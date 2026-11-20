// Mini Ops backend — pure JavaScript, no DOM and no Node APIs, so the same code runs:
//   * inside the practice server (HTTP + a real WebSocket feed — what learners capture), and
//   * inside the browser in the static demo build (no server at all).
//
// One backend instance per run: `createBackend(scenario)` gets the run's scenario, keeps all state
// in memory and is thrown away (dispose) when the next run starts.
//
// Routes are registered by feature modules through `backend.route(method, pattern, handler)`, so a
// new screen can add its API without touching this file. The feed (`/ws/feed`) streams rows
// SignalR-style; see FEED PROTOCOL below.

/** Accounts known to the mock identity provider, and the roles each may switch to. */
export const ACCOUNTS = {
  learner: { password: 'practice@123', roles: ['Super Role', 'Read Only Role', 'Planner Role'] },
  planner: { password: 'practice@123', roles: ['Planner Role', 'Read Only Role'] },
};

/** ASCII record separator: one feed frame can hold several JSON messages, each ended by it. */
export const RS = String.fromCharCode(0x1e);

const randomId = () => Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 10);

export function createBackend(scenario = {}) {
  const timers = new Set();
  const routes = [];
  const sources = new Map(); // feed name -> () => rows[]
  const subscriptions = new Set(); // { feed, filter, select, push }
  const tokens = new Map(); // token -> { user, role, expires }
  const state = { scenario, data: {} };

  const later = (ms, fn) => {
    const t = setTimeout(() => { timers.delete(t); fn(); }, ms);
    timers.add(t);
    return t;
  };
  const every = (ms, fn) => {
    const t = setInterval(fn, ms);
    timers.add(t);
    return t;
  };

  /** Register an API route. `pattern` may contain `:name` segments. */
  function route(method, pattern, handler) {
    const keys = [];
    const re = new RegExp('^' + pattern.replace(/:(\w+)/g, (_, k) => { keys.push(k); return '([^/]+)'; }) + '$');
    routes.push({ method, re, keys, handler });
  }

  // ---------- auth ----------
  const sessionTtl = () => Number(scenario.sessionTtlMs ?? 10 * 60_000);

  function issueToken(user, role) {
    const token = `tok_${randomId()}`;
    tokens.set(token, { user, role, expires: Date.now() + sessionTtl() });
    return token;
  }

  /** The session behind an `Authorization: Bearer …` header, or null. */
  function sessionOf(headers) {
    const header = headers?.authorization ?? headers?.Authorization ?? '';
    const token = /^Bearer\s+(.+)$/i.exec(header)?.[1];
    const session = token ? tokens.get(token) : undefined;
    if (!session || session.expires < Date.now()) return null;
    return { token, ...session };
  }

  const unauthorized = () => ({ status: 401, body: { error: 'missing or expired bearer token' } });

  route('POST', '/api/auth/token', ({ body }) => {
    const account = ACCOUNTS[body?.username];
    if (!account || account.password !== body?.password) return { status: 401, body: { error: 'invalid credentials' } };
    const role = body.role && account.roles.includes(body.role) ? body.role : account.roles[0];
    return { status: 200, body: { token: issueToken(body.username, role), user: body.username, role, expiresInMs: sessionTtl() } };
  });

  route('POST', '/api/auth/switch-role', ({ headers, body }) => {
    const session = sessionOf(headers);
    if (!session) return unauthorized();
    if (!ACCOUNTS[session.user].roles.includes(body?.role)) return { status: 403, body: { error: `role "${body?.role}" is not assigned to ${session.user}` } };
    tokens.delete(session.token);
    return { status: 200, body: { token: issueToken(session.user, body.role), user: session.user, role: body.role } };
  });

  route('GET', '/api/profile', ({ headers }) => {
    const session = sessionOf(headers);
    if (!session) return unauthorized();
    return { status: 200, body: { user: session.user, role: session.role, roles: ACCOUNTS[session.user].roles } };
  });

  // ---------- simple data used by several screens ----------
  route('GET', '/api/broken', () => ({ status: 500, body: { error: 'this endpoint always fails (practice noise)' } }));

  const STAGES = ['Pending Confirmation', 'Order Confirmed', 'In Production', 'In Transit', 'Delivered'];
  const sampleOrders = Array.from({ length: Number(scenario.orders ?? 12) }, (_, i) => ({
    id: `doc-${1000 + i}`,
    order: `SO-${10001 + i}`,
    material: `1020${String(((i * 37) % 90) + 10)}`,
    plant: ['A301', 'A310', 'B200', 'C100'][i % 4],
    stage: STAGES[i % STAGES.length],
    quantity: 100 + ((i * 53) % 900),
  }));
  state.data.orders = sampleOrders;

  route('GET', '/api/orders', ({ headers, query }) => {
    if (scenario.ordersNeedAuth !== false && !sessionOf(headers)) return unauthorized();
    let rows = state.data.orders;
    const stage = query.get?.('stage');
    if (stage) rows = rows.filter((r) => r.stage === stage);
    return { status: 200, body: { value: rows } };
  });

  // ---------- feed ----------
  /** Make `rows()` available as feed `name`. Rows need an `id`; every other key is an attribute. */
  function feedSource(name, rows) {
    sources.set(name, rows);
  }
  feedSource('orders', () => state.data.orders);

  /** Parse `orders?$filter=stage eq 'In Transit'&$select=order,stage` (a tiny OData subset). */
  function parseQuery(query) {
    const [feed, qs = ''] = String(query).split('?');
    const params = new URLSearchParams(qs);
    const select = params.get('$select')?.split(',').map((s) => s.trim()).filter(Boolean) ?? null;
    const filter = params.get('$filter') ?? '';
    const clauses = filter
      ? filter.split(/\s+and\s+/i).map((c) => {
          const m = /^(\w+)\s+(eq|ne|contains)\s+'([^']*)'$/i.exec(c.trim()) ?? /^contains\((\w+),\s*'([^']*)'\)$/i.exec(c.trim());
          if (!m) return () => true;
          if (m.length === 3) return (row) => String(row[m[1]] ?? '').includes(m[2]);
          const [, key, op, value] = m;
          if (op.toLowerCase() === 'eq') return (row) => String(row[key] ?? '') === value;
          if (op.toLowerCase() === 'ne') return (row) => String(row[key] ?? '') !== value;
          return (row) => String(row[key] ?? '').includes(value);
        })
      : [];
    return { feed, select, filter, match: (row) => clauses.every((c) => c(row)) };
  }

  /** One feed message for one row, projected to the subscription's `$select`. */
  function rowMessage(row, select) {
    const attributes = {};
    for (const [key, value] of Object.entries(row)) {
      if (key === 'id') continue;
      if (select && !select.includes(key)) continue;
      attributes[key] = { Value: value };
    }
    return { type: 1, target: 'Rows', item: { documentId: row.id, document: { Id: row.id, Attributes: attributes } } };
  }

  /**
   * Subscribe to a feed. `push(text)` receives raw frame text (messages each ended by RS) — the
   * same text a WebSocket frame carries. Returns an unsubscribe function.
   */
  function subscribe(query, push) {
    const parsed = parseQuery(query);
    const sub = { ...parsed, push };
    subscriptions.add(sub);
    const rows = (sources.get(parsed.feed)?.() ?? []).filter(parsed.match);
    // Rows arrive one frame each, a little apart, like a real streaming query.
    const gap = Number(scenario.feedGapMs ?? 30);
    rows.forEach((row, i) => later(Number(scenario.feedDelayMs ?? 200) + i * gap, () => subscriptions.has(sub) && push(JSON.stringify(rowMessage(row, sub.select)) + RS)));
    later(Number(scenario.feedDelayMs ?? 200) + rows.length * gap + 20, () => subscriptions.has(sub) && push(JSON.stringify({ type: 3, target: 'Completed', item: { count: rows.length } }) + RS));
    return () => subscriptions.delete(sub);
  }

  /** Push an updated row to every subscription that matches it (call after changing data). */
  function publishRow(feed, row) {
    for (const sub of subscriptions) {
      if (sub.feed === feed && sub.match(row)) sub.push(JSON.stringify(rowMessage(row, sub.select)) + RS);
    }
  }

  // Keepalive frames: no data, just noise a frame parser must skip.
  every(Number(scenario.keepaliveMs ?? 4000), () => { for (const sub of subscriptions) sub.push(JSON.stringify({ type: 6 }) + RS); });

  /** Handle one API request. Returns { status, body } or null when no route matches. */
  async function handle(method, path, query, headers, body) {
    for (const r of routes) {
      if (r.method !== method) continue;
      const m = r.re.exec(path);
      if (!m) continue;
      const params = Object.fromEntries(r.keys.map((k, i) => [k, decodeURIComponent(m[i + 1])]));
      return (await r.handler({ params, query, headers: headers ?? {}, body, state, backend })) ?? { status: 204, body: null };
    }
    return null;
  }

  function dispose() {
    for (const t of timers) { clearTimeout(t); clearInterval(t); }
    timers.clear();
    subscriptions.clear();
  }

  const backend = { scenario, state, route, handle, subscribe, publishRow, feedSource, sessionOf, issueToken, later, every, dispose };
  for (const install of installers) install(backend);
  return backend;
}

/** Feature modules register here (`registerBackend(b => b.route(...))`) and run for every instance. */
const installers = [];
export function registerBackend(install) {
  installers.push(install);
}

/*
FEED PROTOCOL (SignalR-like, over ws://<app>/ws/feed)
  client → server  {"protocol":"json","version":1}<RS>                       handshake
  server → client  {}<RS>                                                    handshake ack
  client → server  {"type":1,"target":"Subscribe","arguments":[{"Query":"orders?$filter=stage eq 'In Transit'&$select=order,stage"}]}<RS>
  server → client  {"type":1,"target":"Rows","item":{"documentId":"doc-1000","document":{"Id":"doc-1000","Attributes":{"order":{"Value":"SO-10001"}}}}}<RS>
                   … one frame per row, then {"type":3,"target":"Completed","item":{"count":N}}<RS>
                   {"type":6}<RS> keepalive every few seconds; later updates arrive as more "Rows" frames.
*/
