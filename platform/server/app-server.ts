import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { json, readBody, send, serveFile } from './http-util.ts';
import { APP_PORT, MOCKS } from './paths.ts';

/**
 * The "application under test" (Mini Ops) on its own origin, so a spec writes `page.goto('/')`
 * exactly like a real suite does. Runs are one at a time, so the server holds one current
 * scenario and records the events the app reports for the hidden checks.
 */
export type AppEvent = { name: string; data: Record<string, unknown>; at: number };

let scenario: Record<string, unknown> = {};
let recording = false;
let events: AppEvent[] = [];

export function setScenario(next: Record<string, unknown>, record: boolean): void {
  scenario = { ...next };
  recording = record;
  events = [];
}

export function takeEvents(): AppEvent[] {
  recording = false;
  return events;
}

function page(): string {
  const html = fs.readFileSync(path.join(MOCKS, 'index.html'), 'utf-8');
  const inject = `<script>window.__SCENARIO__ = ${JSON.stringify(scenario).replace(/</g, '\\u003c')};</script>`;
  return html.replace('<!--SCENARIO-->', inject);
}

export function startAppServer(port = APP_PORT): Promise<http.Server> {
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
      if (url.pathname.startsWith('/_mock/') && serveFile(res, MOCKS, url.pathname.slice('/_mock/'.length))) return;
      if (url.pathname === '/favicon.ico') return send(res, 204, '');
      if (url.pathname.startsWith('/_mock/')) return send(res, 404, 'not found');
      return send(res, 200, page(), 'text/html; charset=utf-8');
    } catch (error) {
      send(res, 500, String(error));
    }
  });
  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () => resolve(server));
  });
}
