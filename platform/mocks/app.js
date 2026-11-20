// Mini Ops — the practice application under test.
// One small SPA. Each lesson opens the screen it needs; `window.__SCENARIO__` (set by the practice
// server) and the URL query switch individual traps on and off.

import { renderWelcome } from './screens/welcome.js';
import { renderLogin } from './screens/login.js';
import { renderDashboard } from './screens/dashboard.js';
import { renderFilter } from './screens/filter.js';
import { renderGrid } from './screens/grid.js';

/** Scenario = server-provided defaults, overridden by `?key=value` in the URL. */
export const scenario = (() => {
  const base = { ...(window.__SCENARIO__ ?? {}) };
  for (const [key, raw] of new URLSearchParams(location.search)) {
    // Numbers stay numbers (`rows=0` means zero rows); booleans are written true/false or 1/0
    // and every screen reads them by truthiness.
    base[key] = raw === 'true' ? true : raw === 'false' ? false : /^-?\d+$/.test(raw) ? Number(raw) : raw;
  }
  return base;
})();

/** Report something the user did to the practice server (used only by hidden checks). */
export function emit(name, data = {}) {
  // The static demo has no practice server to report to (and no hidden checks to feed).
  if (window.__MOCK_BASE__) return;
  fetch('/__event', {
    method: 'POST',
    keepalive: true,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, data, at: Date.now() }),
  }).catch(() => {});
}

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Path prefix the app is served under: '' locally, '/app' in the static demo build. */
export const BASE = window.__MOCK_BASE__ ?? '';

/** The current route without the base prefix, e.g. '/grid'. */
export function appPath() {
  const rest = location.pathname.slice(BASE.length) || '/';
  return rest.startsWith('/') ? rest : `/${rest}`;
}

/** Tiny DOM helper: h('div.class#id', { attrs }, ...children). */
export function h(tag, attrs = {}, ...children) {
  const [, name = 'div', rest = ''] = /^([a-z0-9-]+)?(.*)$/i.exec(tag);
  const el = document.createElement(name);
  for (const part of rest.match(/[.#][^.#]+/g) ?? []) {
    if (part[0] === '.') el.classList.add(part.slice(1));
    else el.id = part.slice(1);
  }
  for (const [key, value] of Object.entries(attrs ?? {})) {
    if (value === undefined || value === null || value === false) continue;
    if (key.startsWith('on')) el.addEventListener(key.slice(2).toLowerCase(), value);
    else if (key === 'text') el.textContent = value;
    else el.setAttribute(key, value === true ? '' : value);
  }
  for (const child of children.flat()) {
    if (child === null || child === undefined || child === false) continue;
    el.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return el;
}

const ROUTES = {
  '/home': renderWelcome,
  '/login': renderLogin,
  '/dashboard': renderDashboard,
  '/filter': renderFilter,
  '/grid': renderGrid,
};
const ENTRY = { welcome: '/home', login: '/login', dashboard: '/dashboard', filter: '/filter', grid: '/grid' };

export function navigate(path) {
  history.pushState({}, '', BASE + path);
  route();
}

/** The app chrome every screen shares: brand, navigation and a <main>. */
export function shell(active) {
  const link = (href, label) =>
    h('a', { href: BASE + href, class: active === href ? 'active' : null, onClick: (e) => { e.preventDefault(); navigate(href); } }, label);
  const root = document.querySelector('app-root');
  root.replaceChildren(
    h('header.shell-header', {},
      h('span.shell-header__brand', {}, 'Mini Ops'),
      h('app-main-navigation', {}, link('/home', 'Home'), link('/dashboard', 'Dashboard'), link('/filter', 'Filter'), link('/grid', 'Grid')),
      h('span.shell-header__spacer'),
      h('span.shell-header__user', {}, sessionStorage.getItem('mini-ops.user') ?? 'guest')),
    h('main'),
  );
  return root.querySelector('main');
}

function route() {
  let path = appPath();
  if (path === '/') path = ENTRY[scenario.entry ?? 'welcome'] ?? '/home';
  (ROUTES[path] ?? renderWelcome)({ path, initial: appPath() });
}

window.addEventListener('popstate', route);
// A third-party beacon that is never available here: the kind of known noise a suite learns to ignore.
console.error('analytics beacon unavailable');
route();
