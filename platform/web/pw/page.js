// The page side of the in-browser Playwright runner: Browser → BrowserContext → Page → Locator,
// plus mouse, keyboard, API requests and the network / WebSocket events of Mini Ops.
// Each Page is a real <iframe> showing Mini Ops; the learner's code really clicks, types and
// reads it. Events are dispatched as DOM events, so behaviour that needs a trusted OS-level input
// (native <select> popups, file pickers, CSS :hover) is not available — those APIs say so.
import { describeSteps, isDisabled, isVisible, norm, preview, resolveSteps } from './dom.js';

export class TimeoutError extends Error { constructor(m) { super(m); this.name = 'TimeoutError'; } }
export class ClosedError extends Error { constructor(m = 'Target page, context or browser has been closed') { super(m); this.name = 'Error'; } }
export class Unsupported extends Error {
  constructor(api, why = '') {
    super(`${api} is not available in the in-browser runner${why ? ` (${why})` : ''}.`);
    this.name = 'UnsupportedError';
  }
}

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- a tiny event emitter, Node-style ----------
class Emitter {
  constructor() { this._listeners = new Map(); }
  on(name, fn) { (this._listeners.get(name) ?? this._listeners.set(name, []).get(name)).push(fn); return this; }
  addListener(name, fn) { return this.on(name, fn); }
  once(name, fn) { const w = (...a) => { this.off(name, w); fn(...a); }; w._orig = fn; return this.on(name, w); }
  off(name, fn) { const l = this._listeners.get(name); if (l) this._listeners.set(name, l.filter((x) => x !== fn && x._orig !== fn)); return this; }
  removeListener(name, fn) { return this.off(name, fn); }
  removeAllListeners(name) { if (name) this._listeners.delete(name); else this._listeners.clear(); return this; }
  listenerCount(name) { return this._listeners.get(name)?.length ?? 0; }
  emit(name, ...args) {
    for (const fn of [...(this._listeners.get(name) ?? [])]) {
      try { const r = fn(...args); if (r && typeof r.catch === 'function') r.catch((e) => this._run?.reportListenerError?.(e)); } catch (e) { this._run?.reportListenerError?.(e); }
    }
  }
}

// ---------- in-memory Storage, isolated per context (local) and per page (session) ----------
function makeStorage(map) {
  const api = {
    getItem: (k) => (map.has(String(k)) ? map.get(String(k)) : null),
    setItem: (k, v) => { map.set(String(k), String(v)); },
    removeItem: (k) => { map.delete(String(k)); },
    clear: () => map.clear(),
    key: (i) => [...map.keys()][i] ?? null,
  };
  return new Proxy(api, {
    get: (t, p) => (p === 'length' ? map.size : p in api ? api[p] : typeof p === 'string' && map.has(p) ? map.get(p) : undefined),
    set: (t, p, v) => { map.set(String(p), String(v)); return true; },
    has: (t, p) => map.has(String(p)),
    deleteProperty: (t, p) => { map.delete(String(p)); return true; },
    ownKeys: () => [...map.keys()],
    getOwnPropertyDescriptor: (t, p) => (map.has(String(p)) ? { value: map.get(String(p)), enumerable: true, configurable: true, writable: true } : undefined),
  });
}

const VIEWPORT = { width: 1280, height: 720 };

// ---------- URLs: the app lives under /app on this site; specs see it at the site root ----------
export function toRealUrl(run, url, baseURL) {
  const base = baseURL ?? run.origin;
  const u = new URL(url, base.endsWith('/') ? base : base + '/');
  if (!/^\/?$/.test(new URL(base).pathname) && !url.startsWith('/') && !/^[a-z]+:/i.test(url)) { /* relative to a base path */ }
  if (u.origin !== location.origin) {
    // Nothing listens on another local port in the learner's setup: the same answer a browser gets.
    if (/^(localhost|127\.0\.0\.1|\[::1\])$/.test(u.hostname)) throw new Error(`page.goto: net::ERR_CONNECTION_REFUSED at ${u.href}\nCall log:\n  - navigating to "${u.href}", waiting until "load"`);
    throw new Error(`page.goto: net::ERR_BLOCKED_BY_CLIENT at ${u.href} — the in-browser runner only opens Mini Ops (use a relative path such as '/')`);
  }
  const path = u.pathname.startsWith('/app') ? u.pathname : `/app${u.pathname === '/' ? '/' : u.pathname}`;
  return path + u.search + u.hash;
}
export function toVirtualUrl(win) {
  try {
    const l = win.location;
    if (l.href === 'about:blank') return 'about:blank';
    const path = l.pathname.replace(/^\/app(?=\/|$)/, '') || '/';
    return `${l.origin}${path}${l.search}${l.hash}`;
  } catch { return 'about:blank'; }
}

// ---------- network objects ----------
class Request {
  constructor({ url, method, headers, body, resourceType = 'fetch' }) { Object.assign(this, { _url: url, _method: method, _headers: lower(headers), _body: body, _type: resourceType }); }
  url() { return this._url; }
  method() { return this._method; }
  headers() { return { ...this._headers }; }
  async allHeaders() { return this.headers(); }
  async headerValue(name) { return this._headers[name.toLowerCase()] ?? null; }
  postData() { return this._body === undefined ? null : typeof this._body === 'string' ? this._body : JSON.stringify(this._body); }
  postDataJSON() { const d = this.postData(); return d === null ? null : JSON.parse(d); }
  resourceType() { return this._type; }
  isNavigationRequest() { return this._type === 'document'; }
  response() { return Promise.resolve(this._response ?? null); }
  failure() { return null; }
  timing() { return {}; }
}
const lower = (h = {}) => Object.fromEntries(Object.entries(h).filter(([, v]) => v !== undefined).map(([k, v]) => [k.toLowerCase(), String(v)]));

class Response {
  constructor(request, status, body, headers = {}) { Object.assign(this, { _request: request, _status: status, _body: body, _headers: lower({ 'content-type': 'application/json', ...headers }) }); request._response = this; }
  url() { return this._request.url(); }
  status() { return this._status; }
  statusText() { return STATUS_TEXT[this._status] ?? ''; }
  ok() { return this._status >= 200 && this._status < 300; }
  headers() { return { ...this._headers }; }
  async allHeaders() { return this.headers(); }
  async headerValue(name) { return this._headers[name.toLowerCase()] ?? null; }
  request() { return this._request; }
  async text() { return this._body === null || this._body === undefined ? '' : typeof this._body === 'string' ? this._body : JSON.stringify(this._body); }
  async json() { const t = await this.text(); return JSON.parse(t); }
  async body() { return new TextEncoder().encode(await this.text()); }
  async finished() { return null; }
  frame() { return null; }
}
const STATUS_TEXT = { 200: 'OK', 201: 'Created', 204: 'No Content', 400: 'Bad Request', 401: 'Unauthorized', 403: 'Forbidden', 404: 'Not Found', 409: 'Conflict', 500: 'Internal Server Error' };

class APIResponse {
  constructor(url, status, body, headers = {}) { Object.assign(this, { _url: url, _status: status, _body: body, _headers: lower({ 'content-type': 'application/json', ...headers }) }); }
  url() { return this._url; }
  status() { return this._status; }
  statusText() { return STATUS_TEXT[this._status] ?? ''; }
  ok() { return this._status >= 200 && this._status < 300; }
  headers() { return { ...this._headers }; }
  headersArray() { return Object.entries(this._headers).map(([name, value]) => ({ name, value })); }
  async text() { return this._body === null || this._body === undefined ? '' : typeof this._body === 'string' ? this._body : JSON.stringify(this._body); }
  async json() { return JSON.parse(await this.text()); }
  async body() { return new TextEncoder().encode(await this.text()); }
  async dispose() {}
}

/** APIRequestContext: requests go straight to the Mini Ops backend, as from the test process. */
export class APIRequestContext {
  constructor(run, { baseURL, extraHTTPHeaders, storage } = {}) { Object.assign(this, { _run: run, _baseURL: baseURL ?? run.origin, _headers: extraHTTPHeaders ?? {}, _storage: storage }); }
  async fetch(urlOrRequest, options = {}) {
    const url = typeof urlOrRequest === 'string' ? urlOrRequest : urlOrRequest.url();
    const method = (options.method ?? (typeof urlOrRequest === 'string' ? 'GET' : urlOrRequest.method())).toUpperCase();
    const u = new URL(url, this._baseURL);
    for (const [k, v] of Object.entries(options.params ?? {})) u.searchParams.set(k, String(v));
    const headers = { ...this._headers, ...(options.headers ?? {}) };
    let body = options.data ?? (options.form ? Object.fromEntries(Object.entries(options.form)) : undefined);
    if (typeof body === 'string') { try { body = JSON.parse(body); } catch { /* keep text */ } }
    const result = await this._run.backendFetch(method, u, headers, body);
    if (options.failOnStatusCode && (result.status < 200 || result.status >= 300)) throw new Error(`apiRequestContext.${method.toLowerCase()}: ${result.status} ${STATUS_TEXT[result.status] ?? ''}`);
    return new APIResponse(u.href, result.status, result.body);
  }
  get(url, o = {}) { return this.fetch(url, { ...o, method: 'GET' }); }
  post(url, o = {}) { return this.fetch(url, { ...o, method: 'POST' }); }
  put(url, o = {}) { return this.fetch(url, { ...o, method: 'PUT' }); }
  patch(url, o = {}) { return this.fetch(url, { ...o, method: 'PATCH' }); }
  delete(url, o = {}) { return this.fetch(url, { ...o, method: 'DELETE' }); }
  head(url, o = {}) { return this.fetch(url, { ...o, method: 'HEAD' }); }
  async storageState() { return { cookies: [], origins: [] }; }
  async dispose() {}
}

class WebSocketRoute extends Emitter {
  constructor(run, url) { super(); this._run = run; this._url = url; this._closed = false; }
  url() { return this._url; }
  isClosed() { return this._closed; }
  waitForEvent(name, options = {}) { return waitForEmitterEvent(this._run, this, name, options, 'webSocket'); }
}

function waitForEmitterEvent(run, emitter, name, options, owner) {
  const { predicate, timeout } = typeof options === 'function' ? { predicate: options } : options;
  const ms = timeout ?? run.timeouts.action * 6;
  return new Promise((resolve, reject) => {
    const timer = ms ? setTimeout(() => { emitter.off(name, handler); reject(new TimeoutError(`${owner}.waitForEvent: Timeout ${ms}ms exceeded while waiting for event "${name}"`)); }, ms) : null;
    const handler = async (value) => {
      try {
        if (predicate && !(await predicate(value))) return;
      } catch (e) { clearTimeout(timer); emitter.off(name, handler); reject(e); return; }
      clearTimeout(timer); emitter.off(name, handler); resolve(value);
    };
    emitter.on(name, handler);
  });
}

// ---------- Browser and contexts ----------
export class Browser extends Emitter {
  constructor(run) { super(); this._run = run; this._contexts = []; }
  async newContext(options = {}) { const c = new BrowserContext(this._run, this, options); this._contexts.push(c); return c; }
  async newPage(options = {}) { const c = await this.newContext(options); const p = await c.newPage(); p._ownsContext = true; return p; }
  contexts() { return this._contexts.filter((c) => !c._closed); }
  version() { return 'in-browser'; }
  browserType() { return { name: () => 'chromium' }; }
  isConnected() { return true; }
  async close() { for (const c of this._contexts) await c.close(); }
}

export class BrowserContext extends Emitter {
  constructor(run, browser, options = {}) {
    super();
    this._run = run; this._browser = browser; this._options = options; this._pages = []; this._initScripts = []; this._closed = false;
    this._local = new Map();
    this._timeout = undefined; this._navTimeout = undefined;
    const state = typeof options.storageState === 'string' ? JSON.parse(run.fs.readFileSync(options.storageState, 'utf-8')) : options.storageState;
    for (const origin of state?.origins ?? []) for (const { name, value } of origin.localStorage ?? []) this._local.set(name, value);
    this.request = new APIRequestContext(run, { baseURL: options.baseURL ?? run.baseURL, extraHTTPHeaders: options.extraHTTPHeaders });
    run.contexts.push(this);
  }
  async newPage() {
    if (this._closed) throw new ClosedError();
    const page = new Page(this._run, this);
    this._pages.push(page);
    await page._init();
    this.emit('page', page);
    return page;
  }
  pages() { return this._pages.filter((p) => !p._closed); }
  browser() { return this._browser; }
  async addInitScript(script, arg) { this._initScripts.push({ script, arg }); }
  async storageState(options = {}) {
    const state = { cookies: [], origins: this._local.size ? [{ origin: this._run.origin, localStorage: [...this._local].map(([name, value]) => ({ name, value })) }] : [] };
    if (options.path) this._run.fs.writeFileSync(options.path, JSON.stringify(state, null, 2));
    return state;
  }
  async cookies() { return []; }
  async addCookies() {}
  async clearCookies() {}
  async clearPermissions() {}
  async grantPermissions() {}
  async setExtraHTTPHeaders(h) { this.request._headers = { ...h }; }
  setDefaultTimeout(ms) { this._timeout = ms; }
  setDefaultNavigationTimeout(ms) { this._navTimeout = ms; }
  async route() { throw new Unsupported('browserContext.route', 'network interception is not emulated'); }
  async exposeFunction() { throw new Unsupported('browserContext.exposeFunction'); }
  waitForEvent(name, options = {}) { return waitForEmitterEvent(this._run, this, name, options, 'browserContext'); }
  async close() {
    if (this._closed) return;
    this._closed = true;
    for (const p of this._pages) await p.close();
    this.emit('close', this);
  }
  tracing = { start: async () => {}, stop: async () => {}, startChunk: async () => {}, stopChunk: async () => {} };
}

// ---------- Page ----------
let pageSeq = 0;
export class Page extends Emitter {
  constructor(run, context) {
    super();
    this._run = run; this._context = context; this._closed = false; this._initScripts = [];
    this._session = new Map();
    this._id = ++pageSeq;
    this._timeout = undefined; this._navTimeout = undefined;
    this._viewport = context._options.viewport ?? run.use.viewport ?? VIEWPORT;
    this.mouse = new Mouse(this);
    this.keyboard = new Keyboard(this);
    this.request = context.request;
    this._loadWaiters = [];
    this._lastFrames = [];
  }
  async _init() {
    const frame = document.createElement('iframe');
    frame.className = 'pw-page';
    frame.title = `Mini Ops — trang ${this._id}`;
    frame.setAttribute('width', String(this._viewport.width));
    frame.setAttribute('height', String(this._viewport.height));
    frame.style.width = `${this._viewport.width}px`;
    frame.style.height = `${this._viewport.height}px`;
    frame.src = 'about:blank';
    this._frame = frame;
    this._run.stage.addPage(this);
    frame.addEventListener('load', () => {
      const waiters = this._loadWaiters; this._loadWaiters = [];
      for (const w of waiters) w();
      if (frame.contentWindow?.location.href !== 'about:blank') { this.emit('load', this); this.emit('framenavigated', this.mainFrame()); }
    });
    await new Promise((r) => { if (frame.contentDocument?.readyState === 'complete') r(); else { this._loadWaiters.push(r); setTimeout(r, 300); } });
  }
  get _win() { if (this._closed) throw new ClosedError(); return this._frame.contentWindow; }
  get _doc() { return this._win.document; }

  /** Called by the head script of every Mini Ops document this page loads (see mocks/index.html). */
  _attach(win) {
    const page = this;
    const run = this._run;
    win.__SCENARIO__ = { ...run.scenario };
    try {
      Object.defineProperty(win, 'sessionStorage', { configurable: true, get: () => makeStorage(page._session) });
      Object.defineProperty(win, 'localStorage', { configurable: true, get: () => makeStorage(page._context._local) });
    } catch { /* keep the real storages */ }
    const types = { log: 'log', info: 'info', warn: 'warning', error: 'error', debug: 'debug' };
    for (const [method, type] of Object.entries(types)) {
      const original = win.console[method].bind(win.console);
      win.console[method] = (...args) => {
        original(...args);
        const text = args.map((a) => (typeof a === 'string' ? a : a instanceof win.Error ? `${a.name}: ${a.message}` : (() => { try { return JSON.stringify(a); } catch { return String(a); } })())).join(' ');
        page.emit('console', { type: () => type, text: () => text, args: () => args.map((a) => ({ jsonValue: async () => a })), location: () => ({ url: toVirtualUrl(win), lineNumber: 0, columnNumber: 0 }), page: () => page });
      };
    }
    win.addEventListener('error', (e) => page.emit('pageerror', e.error instanceof win.Error ? e.error : new Error(e.message)));
    win.addEventListener('unhandledrejection', (e) => page.emit('pageerror', e.reason instanceof win.Error ? e.reason : new Error(String(e.reason))));
    win.__LAC_PAGE__ = {
      api: (method, path, headers, body) => page._api(method, path, headers, body),
      feed: (query, deliver) => page._feed(query, deliver),
      event: (name, data) => run.events.push({ name, data: JSON.parse(JSON.stringify(data ?? {})), at: Date.now() }),
    };
    for (const { script, arg } of [...this._context._initScripts, ...this._initScripts]) {
      try {
        if (typeof script === 'function') win.eval(`(${script.toString()})(${arg === undefined ? '' : JSON.stringify(arg)})`);
        else if (typeof script === 'string') win.eval(script);
        else if (script?.content) win.eval(script.content);
        else if (script?.path) win.eval(run.fs.readFileSync(script.path, 'utf-8'));
      } catch (e) { run.log(`[addInitScript] ${e?.message ?? e}`); }
    }
    this.emit('domcontentloaded', this);
  }

  async _api(method, path, headers, body) {
    const url = new URL(path, this._run.origin).href;
    const request = new Request({ url, method, headers, body });
    this.emit('request', request);
    await sleep(5);
    const result = (await this._run.backend.handle(method, path.split('?')[0], new URLSearchParams(path.split('?')[1] ?? ''), lower(headers), body)) ?? { status: 404, body: { error: 'not found' } };
    const response = new Response(request, result.status, result.body);
    if (!this._closed) {
      this.emit('response', response);
      this.emit('requestfinished', request);
      // Chromium echoes every failed request on the console, without its URL.
      if (result.status >= 400) {
        const text = `Failed to load resource: the server responded with a status of ${result.status} (${STATUS_TEXT[result.status] ?? ''})`;
        this.emit('console', { type: () => 'error', text: () => text, args: () => [], location: () => ({ url, lineNumber: 0, columnNumber: 0 }), page: () => this });
      }
    }
    return { status: result.status, body: result.body };
  }

  _feed(query, deliver) {
    const RS = String.fromCharCode(0x1e);
    const ws = new WebSocketRoute(this._run, `${this._run.origin.replace(/^http/, 'ws')}/ws/feed`);
    let unsubscribe = () => {};
    setTimeout(() => {
      if (this._closed) return;
      this.emit('websocket', ws);
      const sent = [JSON.stringify({ protocol: 'json', version: 1 }) + RS, JSON.stringify({ type: 1, target: 'Subscribe', arguments: [{ Query: query }] }) + RS];
      for (const payload of sent) ws.emit('framesent', { payload });
      ws.emit('framereceived', { payload: '{}' + RS });
      unsubscribe = this._run.backend.subscribe(query, (text) => {
        if (this._closed || ws._closed) return;
        ws.emit('framereceived', { payload: text });
        deliver(text);
      });
    }, 5);
    return () => { unsubscribe(); if (!ws._closed) { ws._closed = true; ws.emit('close', ws); } };
  }

  // ----- navigation -----
  _navTimeoutMs(o) { return o?.timeout ?? this._navTimeout ?? this._context._navTimeout ?? this._run.timeouts.navigation; }
  _actionTimeoutMs(o) { return o?.timeout ?? this._timeout ?? this._context._timeout ?? this._run.timeouts.action; }
  async goto(url, options = {}) {
    const real = toRealUrl(this._run, url, this._run.baseURL);
    const loaded = new Promise((r) => this._loadWaiters.push(r));
    this._frame.contentWindow.location.href = real;
    await this._withTimeout(loaded, this._navTimeoutMs(options), `page.goto: Timeout ${this._navTimeoutMs(options)}ms exceeded.\nCall log:\n  - navigating to "${url}", waiting until "load"`);
    await sleep(30);
    return new Response(new Request({ url: this.url(), method: 'GET', headers: {}, resourceType: 'document' }), 200, '');
  }
  async reload(options = {}) {
    const loaded = new Promise((r) => this._loadWaiters.push(r));
    this._win.location.reload();
    await this._withTimeout(loaded, this._navTimeoutMs(options), `page.reload: Timeout ${this._navTimeoutMs(options)}ms exceeded.`);
    await sleep(30);
    return null;
  }
  async goBack() { this._win.history.back(); await sleep(150); return null; }
  async goForward() { this._win.history.forward(); await sleep(150); return null; }
  async _withTimeout(promise, ms, message) {
    let timer;
    try {
      return await Promise.race([promise, new Promise((_, reject) => { timer = setTimeout(() => reject(new TimeoutError(message)), ms); })]);
    } finally { clearTimeout(timer); }
  }
  url() { return this._closed ? 'about:blank' : toVirtualUrl(this._frame.contentWindow); }
  async title() { return this._doc.title; }
  async content() { return '<!DOCTYPE html>' + this._doc.documentElement.outerHTML; }
  async waitForLoadState(state = 'load', options = {}) {
    await this._poll(() => this._doc.readyState === 'complete' || (state === 'domcontentloaded' && this._doc.readyState !== 'loading'), this._navTimeoutMs(options), () => `page.waitForLoadState: Timeout exceeded waiting for "${state}"`);
    if (state === 'networkidle') await sleep(500);
  }
  async waitForURL(url, options = {}) {
    const ms = this._navTimeoutMs(options);
    await this._poll(() => urlMatches(this.url(), url, this._run.baseURL), ms, () => `page.waitForURL: Timeout ${ms}ms exceeded.\n=========================== logs ===========================\nwaiting for navigation to "${url}" until "load"\n  navigated to "${this.url()}"`);
  }
  async waitForTimeout(ms) { await sleep(ms); if (this._closed) throw new ClosedError(); }
  async waitForFunction(fn, arg, options = {}) {
    const ms = options.timeout ?? this._actionTimeoutMs();
    let value;
    await this._poll(() => { value = this._evalIn(fn, [arg]); return !!value; }, ms, () => `page.waitForFunction: Timeout ${ms}ms exceeded.`, options.polling);
    return { jsonValue: async () => value, dispose: async () => {} };
  }
  async waitForSelector(selector, options = {}) {
    const loc = this.locator(selector);
    await loc.waitFor({ state: options.state ?? 'visible', timeout: options.timeout });
    return options.state === 'detached' || options.state === 'hidden' ? null : loc;
  }
  waitForEvent(name, options = {}) { return waitForEmitterEvent(this._run, this, name, options, 'page'); }
  waitForResponse(match, options = {}) {
    const ms = options.timeout ?? this._run.timeouts.action * 6;
    return waitForEmitterEvent(this._run, this, 'response', { timeout: ms, predicate: (r) => matchUrlOrPredicate(r, match, this._run.baseURL) }, 'page')
      .catch((e) => { throw e instanceof TimeoutError ? new TimeoutError(`page.waitForResponse: Timeout ${ms}ms exceeded while waiting for event "response"`) : e; });
  }
  waitForRequest(match, options = {}) {
    const ms = options.timeout ?? this._run.timeouts.action * 6;
    return waitForEmitterEvent(this._run, this, 'request', { timeout: ms, predicate: (r) => matchUrlOrPredicate(r, match, this._run.baseURL) }, 'page');
  }

  // ----- polling primitive -----
  async _poll(check, ms, message, interval = 100) {
    const deadline = Date.now() + ms;
    for (;;) {
      if (this._closed || this._run.aborted) throw new ClosedError();
      let ok = false;
      try { ok = await check(); } catch (e) { if (e instanceof ClosedError) throw e; }
      if (ok) return;
      if (Date.now() > deadline) throw new TimeoutError(message());
      await sleep(typeof interval === 'number' ? interval : 100);
    }
  }

  // ----- evaluation, in the page's own realm -----
  _evalIn(fn, args) {
    const win = this._win;
    if (typeof fn === 'string') {
      const r = win.eval(fn);
      return typeof r === 'function' ? r(...args) : r;
    }
    const compiled = win.eval(`(${fn.toString()})`);
    return compiled(...args);
  }
  async evaluate(fn, arg) { return clone(await this._evalIn(fn, [arg])); }
  async evaluateHandle(fn, arg) { const v = await this._evalIn(fn, [arg]); return { jsonValue: async () => clone(v), evaluate: async (f, a) => clone(this._evalIn(f, [v, a])), dispose: async () => {} }; }
  async addInitScript(script, arg) { this._initScripts.push({ script, arg }); }
  async exposeFunction() { throw new Unsupported('page.exposeFunction'); }
  async route() { throw new Unsupported('page.route', 'network interception is not emulated'); }
  async unroute() {}
  async setContent(html) { this._doc.open(); this._doc.write(html); this._doc.close(); await sleep(20); }
  async setViewportSize(size) {
    this._viewport = { ...size };
    this._frame.style.width = `${size.width}px`; this._frame.style.height = `${size.height}px`;
    this._run.stage.layout();
  }
  viewportSize() { return { ...this._viewport }; }
  async bringToFront() { this._run.stage.show(this); }
  async screenshot(options = {}) { return this._run.screenshot(options, this); }
  async pause() {}
  async emulateMedia() {}
  async setExtraHTTPHeaders() {}
  setDefaultTimeout(ms) { this._timeout = ms; }
  setDefaultNavigationTimeout(ms) { this._navTimeout = ms; }
  context() { return this._context; }
  mainFrame() { return { url: () => this.url(), page: () => this, name: () => '', parentFrame: () => null, locator: (s) => this.locator(s) }; }
  frames() { return [this.mainFrame()]; }
  isClosed() { return this._closed; }
  async close() {
    if (this._closed) return;
    this._closed = true;
    this._run.stage.removePage(this);
    this.emit('close', this);
    if (this._ownsContext) await this._context.close();
  }
  video() { return null; }
  frameLocator() { throw new Unsupported('page.frameLocator', 'Mini Ops has no frames'); }

  // ----- locators -----
  locator(selector, options) { return new Locator(this, []).locator(selector, options); }
  getByRole(role, options = {}) { return new Locator(this, [{ kind: 'role', role, opts: options }]); }
  getByText(text, options = {}) { return new Locator(this, [{ kind: 'text', text, exact: !!options.exact }]); }
  getByLabel(text, options = {}) { return new Locator(this, [{ kind: 'label', text, exact: !!options.exact }]); }
  getByPlaceholder(text, options = {}) { return new Locator(this, [{ kind: 'placeholder', text, exact: !!options.exact }]); }
  getByAltText(text, options = {}) { return new Locator(this, [{ kind: 'alt', text, exact: !!options.exact }]); }
  getByTitle(text, options = {}) { return new Locator(this, [{ kind: 'title', text, exact: !!options.exact }]); }
  getByTestId(id) { return new Locator(this, [{ kind: 'testid', text: id }]); }
  async $(selector) { return (await this.locator(selector).count()) ? this.locator(selector).first() : null; }
  async $$(selector) { return this.locator(selector).all(); }
  async $eval(selector, fn, arg) { return this.locator(selector).first().evaluate(fn, arg); }
  async $$eval(selector, fn, arg) { return this.locator(selector).evaluateAll(fn, arg); }
  // Shortcut actions, the old page.click(selector) style.
  async click(s, o) { return this.locator(s).click(o); }
  async dblclick(s, o) { return this.locator(s).dblclick(o); }
  async fill(s, v, o) { return this.locator(s).fill(v, o); }
  async type(s, v, o) { return this.locator(s).pressSequentially(v, o); }
  async press(s, k, o) { return this.locator(s).press(k, o); }
  async check(s, o) { return this.locator(s).check(o); }
  async uncheck(s, o) { return this.locator(s).uncheck(o); }
  async hover(s, o) { return this.locator(s).hover(o); }
  async focus(s, o) { return this.locator(s).focus(o); }
  async selectOption(s, v, o) { return this.locator(s).selectOption(v, o); }
  async textContent(s, o) { return this.locator(s).textContent(o); }
  async innerText(s, o) { return this.locator(s).innerText(o); }
  async inputValue(s, o) { return this.locator(s).inputValue(o); }
  async getAttribute(s, n, o) { return this.locator(s).getAttribute(n, o); }
  async isVisible(s) { return this.locator(s).isVisible(); }
  async isHidden(s) { return this.locator(s).isHidden(); }
  async isChecked(s) { return this.locator(s).isChecked(); }
  async isEnabled(s) { return this.locator(s).isEnabled(); }
  async isDisabled(s) { return this.locator(s).isDisabled(); }
  async isEditable(s) { return this.locator(s).isEditable(); }
  async dispatchEvent(s, type, init) { return this.locator(s).dispatchEvent(type, init); }
  toString() { return `Page@${this._id}`; }
}

const clone = (v) => {
  if (v === undefined || v === null || typeof v !== 'object') return v;
  try { return JSON.parse(JSON.stringify(v)); } catch { return v; }
};

function urlMatches(actual, expected, baseURL) {
  if (expected instanceof RegExp) { expected.lastIndex = 0; return expected.test(actual); }
  if (typeof expected === 'function') return !!expected(new URL(actual));
  const full = new URL(expected, baseURL).href;
  if (/[*?]/.test(expected)) return globToRegex(full).test(actual);
  return actual === full || actual === expected;
}
const globToRegex = (glob) => new RegExp('^' + glob.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*\*/g, '\u0000').replace(/\*/g, '[^/]*').replace(/\u0000/g, '.*').replace(/\?/g, '.') + '$');
function matchUrlOrPredicate(r, match, baseURL) {
  if (typeof match === 'function') return match(r);
  return urlMatches(r.url(), match, baseURL);
}

// ---------- Locator ----------
export class Locator {
  constructor(page, steps) { this._page = page; this._steps = steps; }
  _with(step) { return new Locator(this._page, [...this._steps, step]); }
  toString() { return describeSteps(this._steps); }
  page() { return this._page; }
  _resolve() { return resolveSteps(this._steps, [this._page._doc]); }

  locator(selectorOrLocator, options = {}) {
    let loc = typeof selectorOrLocator === 'string' ? this._with({ kind: 'css', selector: selectorOrLocator }) : new Locator(this._page, [...this._steps, ...selectorOrLocator._steps]);
    if (Object.keys(options).length) loc = loc.filter(options);
    return loc;
  }
  getByRole(role, options = {}) { return this._with({ kind: 'role', role, opts: options }); }
  getByText(text, options = {}) { return this._with({ kind: 'text', text, exact: !!options.exact }); }
  getByLabel(text, options = {}) { return this._with({ kind: 'label', text, exact: !!options.exact }); }
  getByPlaceholder(text, options = {}) { return this._with({ kind: 'placeholder', text, exact: !!options.exact }); }
  getByAltText(text, options = {}) { return this._with({ kind: 'alt', text, exact: !!options.exact }); }
  getByTitle(text, options = {}) { return this._with({ kind: 'title', text, exact: !!options.exact }); }
  getByTestId(id) { return this._with({ kind: 'testid', text: id }); }
  filter(options = {}) { return this._with({ kind: 'filter', opts: options }); }
  first() { return this._with({ kind: 'nth', index: 0 }); }
  last() { return this._with({ kind: 'nth', index: -1 }); }
  nth(index) { return this._with({ kind: 'nth', index }); }
  or(other) { return this._with({ kind: 'or', other }); }
  and(other) { return this._with({ kind: 'and', other }); }
  frameLocator() { throw new Unsupported('locator.frameLocator', 'Mini Ops has no frames'); }
  contentFrame() { throw new Unsupported('locator.contentFrame', 'Mini Ops has no frames'); }

  // ----- queries without waiting -----
  async count() { return this._resolve().length; }
  async all() { const n = this._resolve().length; return Array.from({ length: n }, (_, i) => this.nth(i)); }
  async isVisible() { const el = this._strictOrFirstNow(); return !!el && isVisible(el); }
  async isHidden() { return !(await this.isVisible()); }
  async allInnerTexts() { return this._resolve().map((el) => el.innerText); }
  async allTextContents() { return this._resolve().map((el) => el.textContent ?? ''); }
  _strictOrFirstNow() {
    const els = this._resolve();
    if (els.length > 1) throw strictError('locator.isVisible', this, els);
    return els[0];
  }

  // ----- waiting for one element -----
  async _one(api, options = {}, { visible = false, enabled = false, editable = false } = {}) {
    const page = this._page;
    const ms = page._actionTimeoutMs(options);
    const deadline = Date.now() + ms;
    const log = [`waiting for ${this}`];
    const note = (m) => { if (log.at(-1) !== `  - ${m}`) log.push(`  - ${m}`); };
    for (;;) {
      if (page._closed || page._run.aborted) throw new ClosedError(`${api}: Target page, context or browser has been closed`);
      const els = this._resolve();
      if (els.length > 1 && options.strict !== false) throw strictError(api, this, els);
      const el = els[0];
      if (el) {
        note(`locator resolved to ${preview(el)}`);
        let why = null;
        if (visible && !isVisible(el)) why = 'element is not visible';
        else if (enabled && isDisabled(el)) why = 'element is not enabled';
        else if (editable && (isDisabled(el) || el.readOnly || el.getAttribute('aria-readonly') === 'true')) why = 'element is not editable';
        if (!why) return el;
        note(why);
      }
      if (Date.now() > deadline) throw new TimeoutError(`${api}: Timeout ${ms}ms exceeded.\nCall log:\n  - ${log.join('\n  ')}`);
      await sleep(100);
    }
  }

  /** Wait until the element is actionable and nothing covers the point we are about to click. */
  async _pointTarget(api, options = {}) {
    const page = this._page;
    const ms = page._actionTimeoutMs(options);
    const deadline = Date.now() + ms;
    let lastWhy = '';
    for (;;) {
      const el = await this._one(api, { ...options, timeout: Math.max(1, deadline - Date.now()) }, { visible: true, enabled: !options.force && api !== 'locator.hover' });
      el.scrollIntoView?.({ block: 'center', inline: 'center', behavior: 'instant' });
      const r = el.getBoundingClientRect();
      const x = r.left + (options.position ? options.position.x : r.width / 2);
      const y = r.top + (options.position ? options.position.y : r.height / 2);
      if (options.force) return { el, x, y };
      const hit = page._doc.elementFromPoint(x, y);
      if (hit && (hit === el || el.contains(hit) || hit.closest('label')?.control === el)) return { el, x, y };
      lastWhy = hit ? `${preview(hit)} intercepts pointer events` : 'element is outside of the viewport';
      if (Date.now() > deadline) {
        throw new TimeoutError(`${api}: Timeout ${ms}ms exceeded.\nCall log:\n  - waiting for ${this}\n    - locator resolved to ${preview(el)}\n  - attempting ${api.split('.')[1]} action\n    - waiting for element to be visible, enabled and stable\n    - element is visible, enabled and stable\n    - scrolling into view if needed\n    - performing ${api.split('.')[1]} action\n    - ${lastWhy}\n  - retrying ${api.split('.')[1]} action`);
      }
      await sleep(100);
    }
  }

  // ----- actions -----
  async click(options = {}) {
    if (options.trial) { await this._pointTarget('locator.click', options); return; }
    const { x, y } = await this._pointTarget('locator.click', options);
    await this._page.mouse.click(x, y, { button: options.button, clickCount: options.clickCount, delay: options.delay, modifiers: options.modifiers });
    await afterAction();
  }
  async dblclick(options = {}) {
    const { x, y } = await this._pointTarget('locator.dblclick', options);
    await this._page.mouse.dblclick(x, y, { button: options.button });
    await afterAction();
  }
  async tap(options = {}) { return this.click(options); }
  async hover(options = {}) {
    const { x, y } = await this._pointTarget('locator.hover', options);
    await this._page.mouse.move(x, y);
    await afterAction();
  }
  async focus(options = {}) { const el = await this._one('locator.focus', options); el.focus(); }
  async blur(options = {}) { const el = await this._one('locator.blur', options); el.blur(); }
  async fill(value, options = {}) {
    const el = await this._one('locator.fill', options, { visible: true, enabled: true, editable: true });
    const win = this._page._win;
    if (el.localName === 'input' || el.localName === 'textarea') {
      const type = (el.getAttribute('type') ?? 'text').toLowerCase();
      if (['checkbox', 'radio', 'button', 'submit', 'reset', 'file', 'image'].includes(type)) throw new Error(`locator.fill: Error: Input of type "${type}" cannot be filled`);
      el.focus();
      const proto = el.localName === 'input' ? win.HTMLInputElement.prototype : win.HTMLTextAreaElement.prototype;
      Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, String(value));
      el.dispatchEvent(new win.InputEvent('input', { bubbles: true, composed: true, inputType: 'insertText', data: String(value) }));
      el.dispatchEvent(new win.Event('change', { bubbles: true }));
    } else if (el.isContentEditable) {
      el.focus(); el.textContent = String(value);
      el.dispatchEvent(new win.InputEvent('input', { bubbles: true, composed: true, inputType: 'insertText', data: String(value) }));
    } else {
      throw new Error(`locator.fill: Error: Element is not an <input>, <textarea> or [contenteditable] element\nCall log:\n  - waiting for ${this}\n    - locator resolved to ${preview(el)}`);
    }
    await afterAction();
  }
  async clear(options = {}) { return this.fill('', options); }
  async pressSequentially(text, options = {}) {
    const el = await this._one('locator.pressSequentially', options, { visible: true });
    el.focus();
    for (const ch of String(text)) { await this._page.keyboard.press(ch); if (options.delay) await sleep(options.delay); }
    await afterAction();
  }
  async type(text, options = {}) { return this.pressSequentially(text, options); }
  async press(key, options = {}) {
    const el = await this._one('locator.press', options, { visible: true });
    el.focus();
    await this._page.keyboard.press(key, options);
    await afterAction();
  }
  async check(options = {}) { await this._setChecked(true, options, 'locator.check'); }
  async uncheck(options = {}) { await this._setChecked(false, options, 'locator.uncheck'); }
  async setChecked(checked, options = {}) { await this._setChecked(!!checked, options, 'locator.setChecked'); }
  async _setChecked(want, options, api) {
    const el = await this._one(api, options, { visible: true, enabled: true });
    const state = () => (el.getAttribute('aria-checked') ? el.getAttribute('aria-checked') === 'true' : !!el.checked);
    if (el.checked === undefined && !el.hasAttribute('aria-checked') && !el.closest('[role=checkbox],[role=radio],[role=switch]')) throw new Error(`${api}: Error: Not a checkbox or radio button`);
    if (state() === want) return;
    const { x, y } = await this._pointTarget(api, options);
    await this._page.mouse.click(x, y);
    await afterAction();
    if (state() !== want) throw new Error(`${api}: Error: Clicking the checkbox did not change its state`);
  }
  async selectOption(values, options = {}) {
    const el = await this._one('locator.selectOption', options, { visible: true, enabled: true });
    if (el.localName !== 'select') throw new Error('locator.selectOption: Error: Element is not a <select> element');
    const list = (Array.isArray(values) ? values : [values]).map((v) => (typeof v === 'object' && v !== null ? v : { valueOrLabel: String(v) }));
    const chosen = [];
    for (const want of list) {
      const option = [...el.options].find((o) => (want.valueOrLabel !== undefined ? o.value === want.valueOrLabel || norm(o.label) === norm(want.valueOrLabel) : (want.value === undefined || o.value === want.value) && (want.label === undefined || norm(o.label) === norm(want.label)) && (want.index === undefined || o.index === want.index)));
      if (!option) throw new TimeoutError(`locator.selectOption: Timeout exceeded.\nCall log:\n  - waiting for ${this}\n    - did not find some options`);
      chosen.push(option);
    }
    for (const o of el.options) o.selected = chosen.includes(o);
    const win = this._page._win;
    el.dispatchEvent(new win.Event('input', { bubbles: true }));
    el.dispatchEvent(new win.Event('change', { bubbles: true }));
    await afterAction();
    return chosen.map((o) => o.value);
  }
  async selectText(options = {}) { const el = await this._one('locator.selectText', options); el.select?.(); }
  async setInputFiles() { throw new Unsupported('locator.setInputFiles', 'there is no file system to upload from'); }
  async dragTo(target, options = {}) {
    const from = await this._pointTarget('locator.dragTo', options);
    const to = await target._pointTarget('locator.dragTo', options);
    const m = this._page.mouse;
    await m.move(from.x, from.y); await m.down(); await m.move(to.x, to.y, { steps: 5 }); await m.up();
  }
  async scrollIntoViewIfNeeded(options = {}) { const el = await this._one('locator.scrollIntoViewIfNeeded', options, { visible: true }); el.scrollIntoView({ block: 'center', behavior: 'instant' }); }
  async dispatchEvent(type, init = {}, options = {}) {
    const el = await this._one('locator.dispatchEvent', options);
    const win = this._page._win;
    const Ctor = /^(click|dblclick|mouse|contextmenu)/.test(type) ? win.MouseEvent : /^pointer/.test(type) ? win.PointerEvent : /^key/.test(type) ? win.KeyboardEvent : /^(focus|blur)/.test(type) ? win.FocusEvent : win.Event;
    el.dispatchEvent(new Ctor(type, { bubbles: true, cancelable: true, composed: true, ...init }));
    await afterAction();
  }
  async highlight() {}

  // ----- reads that wait for one element -----
  async textContent(options = {}) { return (await this._one('locator.textContent', options)).textContent; }
  async innerText(options = {}) { return (await this._one('locator.innerText', options)).innerText; }
  async innerHTML(options = {}) { return (await this._one('locator.innerHTML', options)).innerHTML; }
  async inputValue(options = {}) {
    const el = await this._one('locator.inputValue', options);
    if (!['input', 'textarea', 'select'].includes(el.localName)) throw new Error('locator.inputValue: Error: Node is not an <input>, <textarea> or <select> element');
    return el.value;
  }
  async getAttribute(name, options = {}) { return (await this._one('locator.getAttribute', options)).getAttribute(name); }
  async isChecked(options = {}) { const el = await this._one('locator.isChecked', options); return el.getAttribute('aria-checked') ? el.getAttribute('aria-checked') === 'true' : !!el.checked; }
  async isEnabled(options = {}) { return !isDisabled(await this._one('locator.isEnabled', options)); }
  async isDisabled(options = {}) { return isDisabled(await this._one('locator.isDisabled', options)); }
  async isEditable(options = {}) { const el = await this._one('locator.isEditable', options); return !isDisabled(el) && !el.readOnly; }
  async boundingBox(options = {}) {
    const el = await this._one('locator.boundingBox', options);
    if (!isVisible(el)) return null;
    const r = el.getBoundingClientRect();
    return { x: r.x, y: r.y, width: r.width, height: r.height };
  }
  async evaluate(fn, arg, options = {}) { const el = await this._one('locator.evaluate', options); return clone(await this._page._evalIn(fn, [el, arg])); }
  async evaluateAll(fn, arg) { return clone(await this._page._evalIn(fn, [this._resolve(), arg])); }
  async evaluateHandle(fn, arg, options = {}) { const el = await this._one('locator.evaluateHandle', options); const v = this._page._evalIn(fn, [el, arg]); return { jsonValue: async () => clone(v), dispose: async () => {} }; }
  async elementHandle(options = {}) { await this._one('locator.elementHandle', options); return this; }
  async screenshot(options = {}) { const el = await this._one('locator.screenshot', options, { visible: true }); return this._page._run.screenshot(options, this._page, el); }
  async waitFor(options = {}) {
    const state = options.state ?? 'visible';
    const page = this._page;
    const ms = page._actionTimeoutMs(options);
    const ok = () => {
      const els = this._resolve();
      if (state === 'attached') return els.length > 0;
      if (state === 'detached') return els.length === 0;
      if (els.length > 1) throw strictError('locator.waitFor', this, els);
      return state === 'visible' ? !!els[0] && isVisible(els[0]) : !els[0] || !isVisible(els[0]);
    };
    const deadline = Date.now() + ms;
    for (;;) {
      if (page._closed || page._run.aborted) throw new ClosedError();
      if (ok()) return;
      if (Date.now() > deadline) throw new TimeoutError(`locator.waitFor: Timeout ${ms}ms exceeded.\nCall log:\n  - waiting for ${this} to be ${state}`);
      await sleep(100);
    }
  }
}

function strictError(api, locator, els) {
  const lines = els.slice(0, 10).map((el, i) => `    ${i + 1}) ${preview(el)}`);
  return new Error(`${api}: Error: strict mode violation: ${locator} resolved to ${els.length} elements:\n${lines.join('\n')}${els.length > 10 ? `\n    ...and ${els.length - 10} more` : ''}\n\nCall log:\n  - waiting for ${locator}`);
}

/** Give the app a moment to react to an input, the way a real browser round-trip does. */
const afterAction = () => sleep(16);

// ---------- mouse and keyboard ----------
class Mouse {
  constructor(page) { this._page = page; this._x = 0; this._y = 0; this._buttons = 0; this._over = null; }
  _target(x, y) { const doc = this._page._doc; return doc.elementFromPoint(x, y) ?? doc.documentElement; }
  _fire(target, type, x, y, init = {}) {
    const win = this._page._win;
    const bubbles = !/(enter|leave)$/.test(type);
    const Ctor = type.startsWith('pointer') ? win.PointerEvent : type === 'wheel' ? win.WheelEvent : win.MouseEvent;
    return target.dispatchEvent(new Ctor(type, { bubbles, cancelable: true, composed: true, view: win, clientX: x, clientY: y, screenX: x, screenY: y, buttons: this._buttons, pointerId: 1, pointerType: 'mouse', isPrimary: true, ...init }));
  }
  async move(x, y, options = {}) {
    const steps = Math.max(1, options.steps ?? 1);
    const [fx, fy] = [this._x, this._y];
    for (let i = 1; i <= steps; i++) {
      const cx = fx + ((x - fx) * i) / steps, cy = fy + ((y - fy) * i) / steps;
      const target = this._target(cx, cy);
      // After a navigation the element under the mouse belongs to a dead document: forget it.
      if (this._over && (this._over.ownerDocument !== target.ownerDocument || !this._over.isConnected)) this._over = null;
      if (target !== this._over) {
        const old = this._over;
        if (old?.isConnected) { this._fire(old, 'pointerout', cx, cy, { relatedTarget: target }); this._fire(old, 'mouseout', cx, cy, { relatedTarget: target }); }
        for (let e = old; e && e.nodeType === 1 && !e.contains(target); e = e.parentElement) { this._fire(e, 'pointerleave', cx, cy); this._fire(e, 'mouseleave', cx, cy); }
        this._fire(target, 'pointerover', cx, cy, { relatedTarget: old }); this._fire(target, 'mouseover', cx, cy, { relatedTarget: old });
        const entered = [];
        for (let e = target; e && e.nodeType === 1 && !(old && e.contains(old)); e = e.parentElement) entered.unshift(e);
        for (const e of entered) { this._fire(e, 'pointerenter', cx, cy); this._fire(e, 'mouseenter', cx, cy); }
        this._over = target;
      }
      this._fire(target, 'pointermove', cx, cy); this._fire(target, 'mousemove', cx, cy);
      this._x = cx; this._y = cy;
    }
  }
  async down(options = {}) {
    const button = BUTTON[options.button ?? 'left'];
    this._buttons |= 1 << button;
    const target = this._target(this._x, this._y);
    this._fire(target, 'pointerdown', this._x, this._y, { button, detail: options.clickCount ?? 1 });
    const ok = this._fire(target, 'mousedown', this._x, this._y, { button, detail: options.clickCount ?? 1 });
    if (ok && button === 0) {
      const focusable = target.closest?.('a[href], button, input, select, textarea, [tabindex], [contenteditable="true"], summary');
      if (focusable && !isDisabled(focusable)) focusable.focus({ preventScroll: true });
      else if (this._page._doc.activeElement && this._page._doc.activeElement !== this._page._doc.body) this._page._doc.activeElement.blur();
    }
    this._downTarget = target;
  }
  async up(options = {}) {
    const button = BUTTON[options.button ?? 'left'];
    this._buttons &= ~(1 << button);
    const target = this._target(this._x, this._y);
    const detail = options.clickCount ?? 1;
    this._fire(target, 'pointerup', this._x, this._y, { button, detail });
    this._fire(target, 'mouseup', this._x, this._y, { button, detail });
    if (this._downTarget && this._downTarget.ownerDocument !== target.ownerDocument) this._downTarget = null;
    const clickTarget = this._downTarget && (this._downTarget === target || this._downTarget.contains(target)) ? target : commonAncestor(this._downTarget, target);
    if (clickTarget) {
      if (button === 0) this._fire(clickTarget, 'click', this._x, this._y, { button, detail });
      else if (button === 2) this._fire(clickTarget, 'contextmenu', this._x, this._y, { button, detail });
      else this._fire(clickTarget, 'auxclick', this._x, this._y, { button, detail });
    }
  }
  async click(x, y, options = {}) {
    await this.move(x, y);
    const count = options.clickCount ?? 1;
    for (let i = 1; i <= count; i++) {
      await this.down({ ...options, clickCount: i });
      if (options.delay) await sleep(options.delay);
      await this.up({ ...options, clickCount: i });
    }
    if (count === 2) this._fire(this._target(x, y), 'dblclick', x, y, { button: BUTTON[options.button ?? 'left'], detail: 2 });
    await afterAction();
  }
  async dblclick(x, y, options = {}) { return this.click(x, y, { ...options, clickCount: 2 }); }
  async wheel(deltaX, deltaY) {
    const target = this._target(this._x, this._y);
    const ok = this._fire(target, 'wheel', this._x, this._y, { deltaX, deltaY, deltaMode: 0 });
    if (ok) {
      for (let e = target; e; e = e.parentElement) {
        const s = this._page._win.getComputedStyle(e);
        if (/(auto|scroll)/.test(s.overflowY + s.overflowX) && (e.scrollHeight > e.clientHeight || e.scrollWidth > e.clientWidth)) { e.scrollBy(deltaX, deltaY); await afterAction(); return; }
      }
      this._page._win.scrollBy(deltaX, deltaY);
    }
    await afterAction();
  }
}
const BUTTON = { left: 0, middle: 1, right: 2 };
function commonAncestor(a, b) {
  if (!a || !b) return b ?? a;
  for (let e = a; e; e = e.parentElement) if (e.contains(b)) return e;
  return null;
}

const KEYS = {
  Enter: { code: 'Enter', keyCode: 13, text: '\r' }, Tab: { code: 'Tab', keyCode: 9 }, Escape: { code: 'Escape', keyCode: 27 },
  Backspace: { code: 'Backspace', keyCode: 8 }, Delete: { code: 'Delete', keyCode: 46 }, Space: { code: 'Space', keyCode: 32, key: ' ', text: ' ' },
  ArrowUp: { code: 'ArrowUp', keyCode: 38 }, ArrowDown: { code: 'ArrowDown', keyCode: 40 }, ArrowLeft: { code: 'ArrowLeft', keyCode: 37 }, ArrowRight: { code: 'ArrowRight', keyCode: 39 },
  Home: { code: 'Home', keyCode: 36 }, End: { code: 'End', keyCode: 35 }, PageUp: { code: 'PageUp', keyCode: 33 }, PageDown: { code: 'PageDown', keyCode: 34 },
  Shift: { code: 'ShiftLeft', keyCode: 16 }, Control: { code: 'ControlLeft', keyCode: 17 }, Alt: { code: 'AltLeft', keyCode: 18 }, Meta: { code: 'MetaLeft', keyCode: 91 },
  F1: { code: 'F1', keyCode: 112 }, F5: { code: 'F5', keyCode: 116 },
};

class Keyboard {
  constructor(page) { this._page = page; this._mods = new Set(); }
  _target() { const doc = this._page._doc; return doc.activeElement && doc.activeElement !== doc.documentElement ? doc.activeElement : doc.body; }
  _info(key) {
    if (key === ' ') key = 'Space';
    const k = KEYS[key];
    if (k) return { key: k.key ?? key, code: k.code, keyCode: k.keyCode, text: k.text };
    if (key.length === 1) {
      const upper = key.toUpperCase();
      const code = /[a-z]/i.test(key) ? `Key${upper}` : /\d/.test(key) ? `Digit${key}` : '';
      return { key, code, keyCode: upper.charCodeAt(0), text: key };
    }
    return { key, code: key, keyCode: 0 };
  }
  _fire(target, type, info) {
    const win = this._page._win;
    return target.dispatchEvent(new win.KeyboardEvent(type, { key: info.key, code: info.code, keyCode: info.keyCode, which: info.keyCode, charCode: type === 'keypress' ? info.key.charCodeAt(0) : 0, bubbles: true, cancelable: true, composed: true, view: win, shiftKey: this._mods.has('Shift'), ctrlKey: this._mods.has('Control'), altKey: this._mods.has('Alt'), metaKey: this._mods.has('Meta') }));
  }
  async down(key) {
    const info = this._info(key);
    const target = this._target();
    if (['Shift', 'Control', 'Alt', 'Meta'].includes(info.key)) { this._mods.add(info.key); this._fire(target, 'keydown', info); return; }
    if (!this._fire(target, 'keydown', info)) return;
    const ctrl = this._mods.has('Control') || this._mods.has('Meta');
    if (ctrl && info.key.toLowerCase() === 'a') { target.select?.(); return; }
    if (ctrl) return;
    if (info.text && info.key !== 'Enter') { if (this._fire(target, 'keypress', info)) this._insert(target, info.text); return; }
    this._special(target, info.key);
  }
  async up(key) {
    const info = this._info(key);
    if (['Shift', 'Control', 'Alt', 'Meta'].includes(info.key)) this._mods.delete(info.key);
    this._fire(this._target(), 'keyup', info);
  }
  async press(key, options = {}) {
    const parts = key.split('+').filter(Boolean);
    const main = key.endsWith('++') ? '+' : parts.pop();
    for (const m of parts) await this.down(m === 'ControlOrMeta' ? 'Control' : m);
    await this.down(main);
    if (options.delay) await sleep(options.delay);
    await this.up(main);
    for (const m of parts.reverse()) await this.up(m === 'ControlOrMeta' ? 'Control' : m);
    await afterAction();
  }
  async type(text, options = {}) { for (const ch of String(text)) { await this.press(ch); if (options.delay) await sleep(options.delay); } }
  async insertText(text) { this._insert(this._target(), text); }
  _editable(el) { return (el.localName === 'input' && !['checkbox', 'radio', 'button', 'submit', 'reset'].includes((el.type ?? '').toLowerCase())) || el.localName === 'textarea' || el.isContentEditable; }
  _insert(el, text) {
    const win = this._page._win;
    if (!this._editable(el) || isDisabled(el) || el.readOnly) return;
    if (el.isContentEditable) { el.ownerDocument.execCommand('insertText', false, text); return; }
    try {
      const s = el.selectionStart ?? el.value.length, e = el.selectionEnd ?? el.value.length;
      el.setRangeText(text, s, e, 'end');
    } catch { el.value += text; }
    el.dispatchEvent(new win.InputEvent('input', { bubbles: true, composed: true, inputType: 'insertText', data: text }));
  }
  _special(el, key) {
    const win = this._page._win;
    const doc = this._page._doc;
    if (key === 'Backspace' || key === 'Delete') {
      if (!this._editable(el) || el.isContentEditable) return;
      try {
        let s = el.selectionStart, e = el.selectionEnd;
        if (s === e) { if (key === 'Backspace') s = Math.max(0, s - 1); else e = Math.min(el.value.length, e + 1); }
        el.setRangeText('', s, e, 'end');
      } catch { el.value = el.value.slice(0, -1); }
      el.dispatchEvent(new win.InputEvent('input', { bubbles: true, composed: true, inputType: key === 'Backspace' ? 'deleteContentBackward' : 'deleteContentForward' }));
      return;
    }
    if (key === 'Enter') {
      if (el.localName === 'textarea') { this._insert(el, '\n'); return; }
      if (el.localName === 'input' && el.form) {
        const submitter = el.form.querySelector('button:not([type]), button[type=submit], input[type=submit]');
        if (submitter) submitter.click(); else el.form.requestSubmit?.();
        return;
      }
      if (el.localName === 'button' || (el.localName === 'a' && el.href)) el.click();
      return;
    }
    if (key === 'Space' || key === ' ') {
      if (el.localName === 'button' || (el.localName === 'input' && ['checkbox', 'radio', 'button', 'submit'].includes(el.type))) el.click();
      return;
    }
    if (key === 'Tab') {
      const list = [...doc.querySelectorAll('a[href], button, input, select, textarea, [tabindex]')].filter((e) => !isDisabled(e) && e.tabIndex >= 0 && isVisible(e));
      const i = list.indexOf(el);
      const next = list[(i + (this._mods.has('Shift') ? -1 : 1) + list.length) % list.length];
      next?.focus();
    }
  }
}
