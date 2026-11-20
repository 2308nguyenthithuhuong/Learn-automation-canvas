import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import type { Duplex } from 'node:stream';
import { pathToFileURL } from 'node:url';
import { json, readBody, send, serveFile } from './http-util.ts';
import { APP_PORT, MOCKS } from './paths.ts';

/**
 * The "application under test" (Mini Ops) on its own origin, so a spec writes `page.goto('/')`
 * exactly like a real suite does. Runs are one at a time, so the server holds one current
 * scenario, one backend instance (`mocks/backend.js`) and the events the app reports for the
 * hidden checks.
 */
export type AppEvent = { name: string; data: Record<string, unknown>; at: number };

type Backend = {
  handle: (method: string, path: string, query: URLSearchParams, headers: Record<string, string>, body: unknown) => Promise<{ status: number; body: unknown } | null>;
  subscribe: (query: string, push: (text: string) => void) => () => void;
  dispose: () => void;
  state: Record<string, unknown>;
};
type BackendModule = { createBackend: (scenario: Record<string, unknown>) => Backend; RS: string };

let scenario: Record<string, unknown> = {};
let recording = false;
let events: AppEvent[] = [];
let backend: Backend | undefined;
let backendModule: BackendModule | undefined;

/** Load the backend core plus every feature module in `mocks/backend/` (once per process). */
async function loadBackendModule(): Promise<BackendModule> {
  if (backendModule) return backendModule;
  const core = (await import(pathToFileURL(path.join(MOCKS, 'backend.js')).href)) as BackendModule;
  const dir = path.join(MOCKS, 'backend');
  if (fs.existsSync(dir)) {
    for (const file of fs.readdirSync(dir).filter((f) => f.endsWith('.js') && f !== 'index.js').sort()) {
      await import(pathToFileURL(path.join(dir, file)).href);
    }
  }
  backendModule = core;
  return core;
}

export async function setScenario(next: Record<string, unknown>, record: boolean): Promise<void> {
  scenario = { ...next };
  recording = record;
  events = [];
  backend?.dispose();
  backend = (await loadBackendModule()).createBackend(scenario);
}

export function takeEvents(): AppEvent[] {
  recording = false;
  return events;
}

/** The current backend's state, for hidden checks that inspect server-side data (never exposed over HTTP). */
export function backendState(): Record<string, unknown> {
  return backend?.state ?? {};
}

function page(): string {
  const html = fs.readFileSync(path.join(MOCKS, 'index.html'), 'utf-8');
  const inject = `<script>window.__SCENARIO__ = ${JSON.stringify(scenario).replace(/</g, '\\u003c')};</script>`;
  return html.replace('<!--SCENARIO-->', inject);
}

// ---------- minimal WebSocket server (RFC 6455 text frames; enough for the feed) ----------

function encodeFrame(text: string): Buffer {
  const payload = Buffer.from(text, 'utf-8');
  const header = payload.length < 126
    ? Buffer.from([0x81, payload.length])
    : payload.length < 65536
      ? Buffer.from([0x81, 126, payload.length >> 8, payload.length & 255])
      : Buffer.concat([Buffer.from([0x81, 127, 0, 0, 0, 0]), Buffer.from([(payload.length >>> 24) & 255, (payload.length >>> 16) & 255, (payload.length >>> 8) & 255, payload.length & 255])]);
  return Buffer.concat([header, payload]);
}

/** Parse complete client frames out of `buffer`; returns the frames and the unconsumed rest. */
function decodeFrames(buffer: Buffer): { frames: { opcode: number; text: string }[]; rest: Buffer } {
  const frames: { opcode: number; text: string }[] = [];
  let offset = 0;
  while (buffer.length - offset >= 2) {
    const opcode = buffer[offset] & 0x0f;
    const masked = (buffer[offset + 1] & 0x80) !== 0;
    let length = buffer[offset + 1] & 0x7f;
    let pos = offset + 2;
    if (length === 126) { if (buffer.length < pos + 2) break; length = buffer.readUInt16BE(pos); pos += 2; }
    else if (length === 127) { if (buffer.length < pos + 8) break; length = Number(buffer.readBigUInt64BE(pos)); pos += 8; }
    const maskLength = masked ? 4 : 0;
    if (buffer.length < pos + maskLength + length) break;
    const mask = masked ? buffer.subarray(pos, pos + 4) : undefined;
    pos += maskLength;
    const data = Buffer.from(buffer.subarray(pos, pos + length));
    if (mask) for (let i = 0; i < data.length; i += 1) data[i] ^= mask[i % 4];
    frames.push({ opcode, text: data.toString('utf-8') });
    offset = pos + length;
  }
  return { frames, rest: buffer.subarray(offset) };
}

function handleFeedSocket(req: http.IncomingMessage, socket: Duplex): void {
  const key = req.headers['sec-websocket-key'];
  if (!key || !backend || !backendModule) { socket.destroy(); return; }
  const accept = crypto.createHash('sha1').update(`${key}258EAFA5-E914-47DA-95CA-C5AB0DC85B11`).digest('base64');
  socket.write(['HTTP/1.1 101 Switching Protocols', 'Upgrade: websocket', 'Connection: Upgrade', `Sec-WebSocket-Accept: ${accept}`, '', ''].join('\r\n'));

  const RS = backendModule.RS;
  const owner = backend;
  const unsubscribes: (() => void)[] = [];
  let pending: Buffer = Buffer.alloc(0);
  const push = (text: string) => { if (!socket.destroyed) socket.write(encodeFrame(text)); };

  socket.on('data', (chunk: Buffer) => {
    const { frames, rest } = decodeFrames(Buffer.concat([pending, chunk]));
    pending = rest;
    for (const frame of frames) {
      if (frame.opcode === 0x8) { socket.end(Buffer.from([0x88, 0])); return; }
      if (frame.opcode === 0x9) { socket.write(Buffer.from([0x8a, 0])); continue; }
      for (const message of frame.text.split(RS)) {
        if (!message.trim()) continue;
        let parsed: { protocol?: string; target?: string; arguments?: { Query?: string }[] };
        try { parsed = JSON.parse(message); } catch { continue; }
        if (parsed.protocol) { push('{}' + RS); continue; }
        if (parsed.target === 'Subscribe') {
          for (const argument of parsed.arguments ?? []) {
            if (typeof argument?.Query === 'string') unsubscribes.push(owner.subscribe(argument.Query, push));
          }
        }
      }
    }
  });
  const cleanup = () => { for (const u of unsubscribes) u(); unsubscribes.length = 0; };
  socket.on('close', cleanup);
  socket.on('error', cleanup);
}

export async function startAppServer(port = APP_PORT): Promise<http.Server> {
  await setScenario({}, false);
  const server = http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url ?? '/', `http://localhost:${port}`);
      if (url.pathname === '/__event' && req.method === 'POST') {
        const body = (await readBody(req, 64 * 1024)) as AppEvent;
        if (recording && typeof body?.name === 'string') events.push({ name: body.name, data: body.data ?? {}, at: Date.now() });
        return send(res, 204, '');
      }
      // Hidden checks read state through the runner, never over HTTP: a spec cannot peek at them.
      if (url.pathname.startsWith('/__check')) return json(res, 403, { error: 'not available to specs' });
      if (url.pathname.startsWith('/api/')) {
        const body = req.method === 'GET' || req.method === 'HEAD' ? undefined : await readBody(req);
        const headers = Object.fromEntries(Object.entries(req.headers).map(([k, v]) => [k.toLowerCase(), String(v)]));
        const result = await backend!.handle(req.method ?? 'GET', url.pathname, url.searchParams, headers, body);
        if (!result) return json(res, 404, { error: `no route ${req.method} ${url.pathname}` });
        const delay = Number(scenario.apiDelayMs ?? 0);
        if (delay) await new Promise((r) => setTimeout(r, delay));
        return result.body === null ? send(res, result.status, '') : json(res, result.status, result.body);
      }
      if (url.pathname.startsWith('/_mock/') && serveFile(res, MOCKS, url.pathname.slice('/_mock/'.length))) return;
      if (url.pathname === '/favicon.ico') return send(res, 204, '');
      if (url.pathname.startsWith('/_mock/')) return send(res, 404, 'not found');
      return send(res, 200, page(), 'text/html; charset=utf-8');
    } catch (error) {
      send(res, 500, String(error));
    }
  });
  server.on('upgrade', (req, socket) => {
    if (new URL(req.url ?? '/', 'http://x').pathname === '/ws/feed') handleFeedSocket(req, socket);
    else socket.destroy();
  });
  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () => resolve(server));
  });
}
