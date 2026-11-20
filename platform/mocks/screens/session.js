import { BASE, emit, h, navigate, scenario, shell, sleep } from '../app.js';
import { api, session } from '../client.js';

/**
 * Session app — an app that needs a signed-in session, the way many enterprise SPAs boot:
 *
 *   1. no session → straight to `/login` (and back here after signing in);
 *   2. an "auth-callback" step (URL `/auth-callback`, `#auth-callback`, `app-root` empty) trades the
 *      code in sessionStorage — or a remembered sign-in in localStorage — for a real API token;
 *   3. the workspace mounts inside `app-root`; `window.APP_CONFIG` is set a little LATER;
 *   4. `GET /api/profile` with the bearer token; only then is the app really signed in.
 *
 * Where things live: token / user / role / expiresAt in **sessionStorage** (`mini-ops.*`), so a
 * Playwright storageState file does not keep them. With `rememberLogin` (default on) a sign-in
 * ticket is also kept in **localStorage** (`mini-ops.remember`), which storageState does keep.
 *
 * Scenario knobs: `rememberLogin` (true), `callbackMs` (400), `configDelayMs` (700),
 * `sessionTtlMs` (backend, 10 min). Events: sessionRedirect, sessionBoot, profileLoaded,
 * ordersLoaded, ordersClickedTooEarly.
 */
const REMEMBER_KEY = 'mini-ops.remember';
const EXPIRES_KEY = 'mini-ops.expiresAt';
let bootId = 0;

export function renderSession({ path } = {}) {
  document.title = 'Mini Ops — Session';
  const id = ++bootId;
  boot(id, path && path !== '/auth-callback' ? path : '/session').catch((error) => console.warn('session boot failed', error));
}

const remembered = () => {
  if (scenario.rememberLogin === false) return null;
  try { return JSON.parse(localStorage.getItem(REMEMBER_KEY) ?? 'null'); } catch { return null; }
};

function clearSession() {
  session.clear();
  sessionStorage.removeItem(EXPIRES_KEY);
}

function toLogin(reason) {
  clearSession();
  if (reason === 'expired') localStorage.removeItem(REMEMBER_KEY);
  emit('sessionRedirect', { reason });
  if (scenario.afterLogin === undefined) scenario.afterLogin = '/session';
  navigate('/login');
}

async function boot(id, home) {
  const root = document.querySelector('app-root');
  const token = session.token;
  const ticket = remembered();
  if (!token && !ticket) return toLogin('no-session');
  const expiresAt = Number(sessionStorage.getItem(EXPIRES_KEY) ?? 0);
  if (token && token.startsWith('tok_') && expiresAt && expiresAt < Date.now()) return toLogin('expired');

  // ---- auth-callback: nothing inside app-root yet ----
  root.replaceChildren();
  document.getElementById('auth-callback')?.remove();
  history.replaceState({}, '', `${BASE}/auth-callback`);
  const overlay = h('div#auth-callback.auth-callback', { style: 'max-width:420px;margin:90px auto;text-align:center' },
    h('h1', { style: 'font-size:20px' }, 'Signing you in…'),
    h('p', {}, 'Completing the sign-in callback.'));
  document.body.prepend(overlay);

  const via = token ? (token.startsWith('tok_') ? 'token' : 'code') : 'ticket';
  const [answer] = await Promise.all([
    api('/api/session/callback', { method: 'POST', auth: false, body: token ? { user: session.user, code: token } : { ticket: ticket.ticket } }),
    sleep(Number(scenario.callbackMs ?? 400)),
  ]);
  if (id !== bootId) return;
  overlay.remove();
  history.replaceState({}, '', `${BASE}${home}`);
  if (answer.status !== 200) return toLogin(via === 'code' ? 'no-session' : 'expired');

  const { token: apiToken, user, role, expiresAt: until, ticket: newTicket } = answer.body;
  session.save({ token: apiToken, user, role });
  sessionStorage.setItem(EXPIRES_KEY, String(until));
  if (newTicket && scenario.rememberLogin !== false) localStorage.setItem(REMEMBER_KEY, JSON.stringify({ user, ticket: newTicket }));
  emit('sessionBoot', { via, user });

  // ---- the workspace is visible from here on, but not signed in yet ----
  const main = shell('/session');
  let profileReady = false;
  const status = h('p#profile-status', { role: 'status' }, 'Loading profile…');
  const ordersBox = h('div#orders-box', {}, h('p', {}, 'No orders loaded.'));
  const cell = (text) => h('td', { style: 'padding:3px 10px' }, text);
  const loadOrders = async () => {
    // A click during boot is silently ignored, like a button whose handler is not wired up yet.
    if (!profileReady) { emit('ordersClickedTooEarly'); return; }
    const res = await api('/api/orders');
    if (res.status !== 200) { ordersBox.replaceChildren(h('p.login-error', { role: 'alert' }, `Could not load orders (${res.status})`)); return; }
    const rows = res.body.value;
    ordersBox.replaceChildren(h('table#orders-table', { style: 'border-collapse:collapse' },
      h('thead', {}, h('tr', {}, h('th', {}, 'Order'), h('th', {}, 'Stage'))),
      h('tbody', {}, rows.map((r) => h('tr', {}, cell(r.order), cell(r.stage))))));
    emit('ordersLoaded', { count: rows.length });
  };
  main.append(
    h('h1', {}, 'Workspace'),
    status,
    h('div.actions', {}, h('button.btn.btn-primary#load-orders', { type: 'button', onClick: loadOrders }, 'Load orders')),
    ordersBox,
  );

  await sleep(Number(scenario.configDelayMs ?? 700));
  if (id !== bootId) return;
  window.APP_CONFIG = { apiBase: '/api', user, role, environment: 'practice', features: ['orders', 'profile'] };

  const profile = await api('/api/profile');
  if (id !== bootId) return;
  if (profile.status !== 200) return toLogin('expired');
  profileReady = true;
  status.textContent = `Signed in as ${profile.body.user} (${profile.body.role})`;
  emit('profileLoaded', { user: profile.body.user, via });
}
