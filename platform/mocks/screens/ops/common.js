// Shared pieces of the Ops application: the authenticated shell, the user-settings panel (role
// switch), toasts, modal helper and a canvas table used by every Ops grid.
import { BASE, appPath, h, navigate, scenario, sleep } from '../../app.js';
import { api, session } from '../../client.js';

export const ROW_HEIGHT = 25;
export const COL_WIDTH = 140;

/** Make sure there is a live session; otherwise go through the login and come back here. */
export async function requireSession(returnTo = appPath() + location.search) {
  if (session.token) {
    const { status, body } = await api('/api/profile');
    if (status === 200) return body;
  }
  session.clear();
  scenario.afterLogin = returnTo;
  navigate('/login');
  return null;
}

/**
 * The Ops chrome: brand, navigation, user settings. Boots like a real SPA: an `/ops/auth-callback`
 * step, then `window.APP_CONFIG`, then the navigation and <main>. Resolves to { main, profile }.
 */
export async function opsShell(active) {
  const root = document.querySelector('app-root');
  root.replaceChildren(h('div.empty-state', {}, 'Loading…'));
  const path = appPath();
  const target = (path === '/' || path === '/ops' || path === '/ops/auth-callback' ? '/ops/dashboard' : path) + location.search;
  history.replaceState({}, '', `${BASE}/ops/auth-callback`);
  const profile = await requireSession(target);
  if (!profile) return null;
  await sleep(Number(scenario.bootMs ?? 300));
  history.replaceState({}, '', BASE + target);
  window.APP_CONFIG = { apiBaseUrl: `${location.origin}/api/`, environment: 'practice-test' };

  const link = (href, label) => h('a', { href: BASE + href, class: active === href ? 'active' : null, onClick: (e) => { e.preventDefault(); navigate(href); } }, label);
  const settings = settingsPanel(profile);
  root.replaceChildren(
    h('header.shell-header', {},
      h('span.shell-header__brand', {}, 'Mini Ops'),
      h('app-main-navigation', {}, link('/ops/dashboard', 'Dashboards'), link('/ops/admin/users', 'Admin'), link('/ops/masterdata', 'Master data')),
      h('span.shell-header__spacer'),
      h('span.shell-header__icons', { 'aria-hidden': 'true' }, h('i.ico.ico-search'), h('i.ico.ico-bell'), h('i.ico.ico-help')),
      h('span.shell-header__env', { 'aria-hidden': 'true' }, 'PRACTICE'),
      settings),
    h('main'),
  );
  ensureToasts();
  return { main: root.querySelector('main'), profile };
}

function settingsPanel(profile) {
  const panel = h('div.user-settings');
  const trigger = h('button.trigger.btn', { 'aria-label': 'User settings' }, `👤 ${profile.user}`);
  const wrap = h('div.fixed-shell-section__user-settings', { style: 'position:relative' }, trigger, panel);
  trigger.addEventListener('click', () => {
    if (panel.classList.toggle('open')) draw();
    else panel.replaceChildren();
  });
  function draw() {
    const selected = h('button.selected-dropdown-item.btn', {}, profile.role);
    const menu = h('div.dropdown-menu', { style: 'display:none' });
    selected.addEventListener('click', () => {
      if (menu.style.display === 'none') {
        menu.style.display = 'block';
        menu.replaceChildren();
        // The menu's items mount a beat after it opens.
        setTimeout(() => menu.append(...profile.roles.map((role) => h('a.dropdown-item', { href: '#', onClick: (e) => { e.preventDefault(); pick(role); } }, role))), 300);
      } else menu.style.display = 'none';
    });
    async function pick(role) {
      menu.style.display = 'none';
      if (role === profile.role) return;
      // The label flips first; the new token lands later; then the whole app reloads.
      selected.textContent = role;
      await sleep(Number(scenario.roleSwitchDelayMs ?? 800));
      const { status, body } = await api('/api/auth/switch-role', { method: 'POST', body: { role } });
      if (status === 200) session.save(body);
      location.reload();
    }
    panel.replaceChildren(
      h('div.selection-row', {}, h('span.selection-row__label', {}, 'Selected Role'), h('div.dropdown', {}, selected, menu)),
      h('div.selection-row', {}, h('span.selection-row__label', {}, 'Time Zone'), h('span', {}, 'UTC')),
      h('div.selection-row', {}, h('span.selection-row__label', {}, 'Date & Time Format'), h('span', {}, 'YYYY-MM-DD')),
    );
  }
  return wrap;
}

// ---------- toasts ----------
function ensureToasts() {
  if (!document.getElementById('toast-container')) document.body.append(h('div#toast-container', { style: 'position:fixed;right:16px;bottom:16px;z-index:2000;display:flex;flex-direction:column;gap:8px' }));
}
export function toast(text, kind = 'success') {
  ensureToasts();
  const el = h('div.toast', { role: 'status', class: `toast toast--${kind}`, style: `background:${kind === 'error' ? '#b42318' : '#1f7a4a'};color:#fff;padding:10px 14px;border-radius:6px;box-shadow:0 4px 12px rgba(0,0,0,.2);max-width:360px` }, text);
  document.getElementById('toast-container').append(el);
  setTimeout(() => el.remove(), Number(scenario.toastMs ?? 4000));
}

// ---------- modals ----------
/** A modal on the stack. `role=dialog`; the element is a `modal-container` like many UI libraries render. */
export function modal(className, title, body, footer = []) {
  const close = () => backdrop.remove();
  const card = h(`modal-container.modal-card.${className}`, { role: 'dialog', 'aria-label': title },
    h('div.modal-card__header', {}, h('span.modal-card__title', {}, title), h('button.btn.close', { 'aria-label': 'Close', onClick: close }, '✕')),
    h('div.modal-card__body', {}, body),
    footer.length ? h('div.modal-card__footer', {}, ...footer) : null);
  const backdrop = h('div.backdrop', {}, card);
  document.body.append(backdrop);
  return { card, close, backdrop };
}

// ---------- canvas table ----------
/**
 * A table painted on <canvas> (8 visible rows of 25 px, 140 px columns) under a DOM header row.
 * `rows` are arrays of cell strings aligned with `columns`. Returns { el, setRows, setColumns, … }.
 */
export function canvasTable({ columns, visibleRows = 8, onDblClick, onContextMenu, onClick, scrollbar = false, paintDelayMs = 0 }) {
  let cols = columns;
  let rows = [];
  let scrollRow = 0;
  let scrollCol = 0;
  let selected = -1;
  let painted = paintDelayMs === 0;
  const visibleCols = 5;
  const header = h('table.table-header');
  const canvas = h('canvas', { width: visibleCols * COL_WIDTH, height: visibleRows * ROW_HEIGHT });
  const sheet = h('div.canvas-sheet', {}, canvas);
  const el = h('div.data-table', { style: 'overflow:visible' }, header, sheet);
  if (window.devicePixelRatio !== 1) el.style.zoom = '0.8';
  if (!painted) setTimeout(() => { painted = true; paint(); }, paintDelayMs);

  function drawHeader() {
    header.replaceChildren(h('tr', {}, cols.slice(scrollCol, scrollCol + visibleCols).map((c) => h('th', {}, h('span.header-item__label', {}, c)))));
  }
  function paint() {
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (!painted) return;
    ctx.font = '13px Segoe UI, Arial, sans-serif';
    const bottom = scrollbar ? canvas.height - 12 : canvas.height;
    for (let r = 0; r < Math.min(visibleRows, rows.length - scrollRow); r += 1) {
      const index = scrollRow + r;
      if (r * ROW_HEIGHT + ROW_HEIGHT > bottom + 6) break;
      ctx.fillStyle = index === selected ? '#d6e8fb' : r % 2 ? '#f2f5f8' : '#ffffff';
      ctx.fillRect(0, r * ROW_HEIGHT, canvas.width, ROW_HEIGHT);
      ctx.fillStyle = '#1f2933';
      rows[index].slice(scrollCol, scrollCol + visibleCols).forEach((cell, c) => ctx.fillText(String(cell ?? ''), c * COL_WIDTH + 8, r * ROW_HEIGHT + 17, COL_WIDTH - 12));
    }
    if (scrollbar) {
      // A horizontal scrollbar drawn INTO the canvas, as wide grids do.
      ctx.fillStyle = '#e4e8ee';
      ctx.fillRect(0, canvas.height - 12, canvas.width, 12);
      ctx.fillStyle = '#9aa5b1';
      ctx.fillRect(4, canvas.height - 10, canvas.width * 0.6, 8);
    }
  }
  function rowAt(event) {
    if (!painted) return -1;
    const rect = canvas.getBoundingClientRect();
    const visual = Math.floor((event.clientY - rect.top) / (rect.height / visibleRows));
    const index = scrollRow + visual;
    return visual >= 0 && index < rows.length ? index : -1;
  }
  canvas.addEventListener('dblclick', (e) => { const i = rowAt(e); if (i >= 0) { selected = i; paint(); } onDblClick?.(i, e); });
  canvas.addEventListener('click', (e) => { const i = rowAt(e); if (i >= 0) { selected = i; paint(); } onClick?.(i, e); });
  canvas.addEventListener('contextmenu', (e) => { e.preventDefault(); const i = rowAt(e); if (i >= 0) onContextMenu?.(i, e); });
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    if (e.deltaY) scrollRow = Math.max(0, Math.min(Math.max(0, rows.length - visibleRows), scrollRow + Math.sign(e.deltaY) * 3));
    if (e.deltaX) scrollCol = Math.max(0, Math.min(Math.max(0, cols.length - visibleCols), scrollCol + Math.sign(e.deltaX) * 2));
    drawHeader(); paint();
  }, { passive: false });
  drawHeader();
  return {
    el, canvas,
    setRows(next) { rows = next; if (selected >= rows.length) selected = -1; paint(); },
    setColumns(next) { cols = next; scrollCol = 0; drawHeader(); paint(); },
    repaint: paint,
  };
}

/** Close the context menu, if any. */
export function closeContextMenu() {
  document.querySelector('.context-menu')?.remove();
}

/** A context menu at the pointer with the given links. */
export function contextMenu(x, y, links) {
  closeContextMenu();
  const menu = h('div.context-menu', { style: `left:${x}px;top:${y}px` }, links.map(([label, fn]) => h('a', { href: '#', onClick: (e) => { e.preventDefault(); menu.remove(); fn(); } }, label)));
  document.body.append(menu);
  setTimeout(() => document.addEventListener('click', (ev) => { if (!menu.contains(ev.target)) menu.remove(); }, { once: true }), 0);
  return menu;
}
