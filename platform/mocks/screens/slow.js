import { BASE, emit, h, scenario, shell } from '../app.js';

const STYLE = `
.slow-card { background:#fff; border:1px solid #d5dde6; border-radius:6px; padding:14px 16px; max-width:640px; margin-bottom:14px; }
.slow-card table { width:100%; border-collapse:collapse; }
.slow-card th, .slow-card td { text-align:left; padding:6px 10px; border-bottom:1px solid #f0f3f6; font-size:13px; }
.slow-card th { color:#61758a; font-weight:500; width:40%; }
.slow-actions { display:flex; gap:12px; align-items:center; flex-wrap:wrap; margin:10px 0; }
.skeleton { height:22px; border-radius:4px; color:#8a9bb0; padding:4px 10px; margin-bottom:8px;
  background:linear-gradient(90deg,#eef1f5 25%,#f7f9fb 50%,#eef1f5 75%); background-size:200% 100%; animation:skeleton 1.2s infinite; }
@keyframes skeleton { from { background-position:200% 0; } to { background-position:-200% 0; } }
.auth-callback { padding:40px; text-align:center; color:#61758a; }
`;

/** Clicks the order link received since the page loaded (the first ones are swallowed). */
let navClicks = 0;
let signedIn = false;
let timers = [];

const later = (ms, fn) => { timers.push(setTimeout(fn, ms)); };
const every = (ms, fn) => { timers.push(setInterval(fn, ms)); };
const knob = (name, fallback) => Number(scenario[name] ?? fallback);

/**
 * Slow & flaky UI — an "order tracker" whose UI misbehaves the way real ones do.
 *
 * Views: home (`/slow`), order (`/slow?view=order`), and a transient `/auth-callback` page.
 *  - home: the "Open order SO-10042" link swallows its first `swallowClicks` (1) clicks — only the
 *    next one navigates; "Load details" is disabled for `enableMs` (2500); "Sign in again" goes
 *    through `/auth-callback` for `callbackMs` (2500) before landing back on `/slow`.
 *  - order: one `.skeleton` placeholder for `skeletonMs` (1200), then the values. Active Stage is
 *    "Pending Confirmation" and becomes "Order Confirmed" `stageDelayMs` after the view opened
 *    (default: random 3–10 s; `stageNever` keeps it pending). Order Status "Open" becomes "Blocked"
 *    at `statusChangeMs` (0 = never). Delivery Status "Awaiting carrier" becomes "Shipped" at
 *    `deliveryMs` (0 = never). ETA flickers to "Recalculating…" every `flickerMs` (0 = off).
 * `view` in the scenario picks the first view when the app opens on `/`.
 * Events: navClick { n, swallowed }, navigated { view }, detailsLoaded, signedIn, stageChanged,
 * statusChanged, deliveryChanged.
 */
export function renderSlow() {
  document.title = 'Mini Ops — Order tracker';
  if (!document.getElementById('slow-style')) document.head.append(h('style#slow-style', {}, STYLE));
  const query = new URLSearchParams(location.search);
  const atEntry = location.pathname === `${BASE}/` || location.pathname === BASE;
  const view = query.get('view') ?? (atEntry ? scenario.view : undefined) ?? 'home';
  draw(view === 'order' ? 'order' : 'home');
}

function go(url, view, replace = false) {
  history[replace ? 'replaceState' : 'pushState']({}, '', BASE + url);
  draw(view);
}

function draw(view) {
  for (const t of timers) { clearTimeout(t); clearInterval(t); }
  timers = [];
  const main = shell('/slow');
  if (view === 'order') drawOrder(main);
  else if (view === 'callback') drawCallback(main);
  else drawHome(main);
}

function drawHome(main) {
  const link = h('a.order-link', { href: `${BASE}/slow?view=order` }, 'Open order SO-10042');
  link.addEventListener('click', (event) => {
    event.preventDefault();
    navClicks += 1;
    // The app is "still wiring up its router": the first clicks do nothing at all.
    if (navClicks <= knob('swallowClicks', 1)) {
      emit('navClick', { n: navClicks, swallowed: true });
      return;
    }
    emit('navClick', { n: navClicks, swallowed: false });
    emit('navigated', { view: 'order' });
    go('/slow?view=order', 'order');
  });

  const load = h('button.btn#load-details', { type: 'button', disabled: true }, 'Load details');
  const loadResult = h('span#load-result');
  load.addEventListener('click', () => {
    loadResult.textContent = 'Details loaded';
    emit('detailsLoaded');
  });
  later(knob('enableMs', 2500), () => { load.disabled = false; });

  const signIn = h('button.btn#sign-in', { type: 'button' }, 'Sign in again');
  signIn.addEventListener('click', () => go('/auth-callback?code=practice', 'callback'));

  main.append(
    h('h1', {}, 'Order tracker'),
    h('div.slow-card', {},
      h('p#signed-in', {}, signedIn ? 'Signed in as learner' : 'Not signed in'),
      h('div.slow-actions', {}, link),
      h('div.slow-actions', {}, load, loadResult),
      h('div.slow-actions', {}, signIn)),
  );
}

function drawCallback(main) {
  main.append(h('div.auth-callback', {}, 'Signing you in…'));
  later(knob('callbackMs', 2500), () => {
    // The user may have left through the app chrome meanwhile: do not pull them back.
    if (!location.pathname.endsWith('/auth-callback')) return;
    signedIn = true;
    emit('signedIn');
    go('/slow', 'home', true);
  });
}

function drawOrder(main) {
  const skeleton = h('div.skeleton', { 'aria-busy': 'true' }, 'Loading order…');
  const key = h('span#order-key');
  const stage = h('td#active-stage');
  const status = h('td#order-status');
  const delivery = h('td#delivery-status');
  let eta = h('td#eta');
  const back = h('a', { href: `${BASE}/slow`, onClick: (e) => { e.preventDefault(); go('/slow', 'home'); } }, '← Back to tracker');

  main.append(
    back,
    h('h1', {}, 'Order ', key),
    h('div.slow-card', {},
      skeleton,
      h('table', {}, h('tbody', {},
        h('tr', {}, h('th', {}, 'Active Stage'), stage),
        h('tr', {}, h('th', {}, 'Order Status'), status),
        h('tr', {}, h('th', {}, 'Delivery Status'), delivery),
        h('tr', {}, h('th', {}, 'ETA'), eta)))),
  );

  const values = { stage: 'Pending Confirmation', status: 'Open', delivery: 'Awaiting carrier', eta: '2026-12-06' };
  let loaded = false;
  const paint = () => {
    if (!loaded) return;
    key.textContent = 'SO-10042';
    stage.textContent = values.stage;
    status.textContent = values.status;
    delivery.textContent = values.delivery;
    eta.textContent = values.eta;
  };

  later(knob('skeletonMs', 1200), () => { skeleton.remove(); loaded = true; paint(); });

  const stageDelay = scenario.stageDelayMs === undefined ? 3000 + Math.floor(Math.random() * 7000) : knob('stageDelayMs', 4000);
  if (!scenario.stageNever) {
    later(stageDelay, () => { values.stage = 'Order Confirmed'; paint(); emit('stageChanged', { stage: values.stage }); });
  }
  if (knob('statusChangeMs', 0) > 0) {
    later(knob('statusChangeMs', 0), () => { values.status = 'Blocked'; paint(); emit('statusChanged', { status: values.status }); });
  }
  if (knob('deliveryMs', 0) > 0) {
    later(knob('deliveryMs', 0), () => { values.delivery = 'Shipped'; paint(); emit('deliveryChanged', { delivery: values.delivery }); });
  }
  if (knob('flickerMs', 0) > 0) {
    every(knob('flickerMs', 0), () => {
      if (!loaded) return;
      // The cell is rebuilt on every recalculation: briefly blank-ish, then the value again.
      const fresh = h('td#eta', {}, 'Recalculating…');
      eta.replaceWith(fresh);
      setTimeout(() => { fresh.textContent = values.eta; }, 250);
      eta = fresh;
    });
  }
}
