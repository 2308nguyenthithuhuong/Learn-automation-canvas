import { emit, h, scenario, shell, sleep } from '../app.js';
import { api } from '../client.js';

/**
 * Noisy page — a page that complains a lot, most of it harmless:
 *   known noise on every load: `analytics beacon unavailable` (app.js), a benign
 *   `ResizeObserver loop completed with undelivered notifications.` and `GET /api/broken` (500);
 *   a REAL console error with `consoleError=true`; an uncaught page error with `pageError=true`
 *   or the "Trigger crash" button.
 * Content: an orders table that opens a details panel, a notes list (server-side, `/api/notes`),
 * a slow report (`reportMs`, default 3000) and an optional welcome tour overlay (`tour=true`,
 * hidden when localStorage `mini-ops.tourSeen` is `1`). `shuffle=true` rotates the orders.
 */
export const REAL_ERROR = 'Order total could not be computed: price is undefined';
export const CRASH = 'Unhandled crash: order cache is corrupted';

const ORDERS = [
  { order: 'SO-20001', material: '102037', stage: 'Order Confirmed', quantity: 120 },
  { order: 'SO-20002', material: '102074', stage: 'In Production', quantity: 480 },
  { order: 'SO-20003', material: '102011', stage: 'In Transit', quantity: 75 },
  { order: 'SO-20004', material: '102048', stage: 'Delivered', quantity: 300 },
  { order: 'SO-20005', material: '102085', stage: 'Pending Confirmation', quantity: 640 },
];

export function renderNoisy() {
  document.title = 'Mini Ops — Noisy page';
  const main = shell('/noisy');

  // ---- noise ----
  console.error('ResizeObserver loop completed with undelivered notifications.');
  api('/api/broken', { auth: false });
  if (scenario.consoleError) console.error(REAL_ERROR);
  if (scenario.pageError) setTimeout(() => { throw new Error(CRASH); }, 50);

  const offset = scenario.shuffle ? Math.floor(Math.random() * ORDERS.length) : 0;
  const orders = ORDERS.map((_, i) => ORDERS[(i + offset) % ORDERS.length]);

  const panel = h('div.details-panel#order-panel', { hidden: true, style: 'margin-top:12px' });
  const openOrder = (o, index) => {
    panel.hidden = false;
    panel.replaceChildren(
      h('div.details-panel__header', {}, h('span', {}, o.order)),
      h('table', {}, h('tbody', {},
        h('tr', {}, h('th', {}, 'Material Number'), h('td', {}, o.material)),
        h('tr', {}, h('th', {}, 'Active Stage'), h('td', {}, o.stage)),
        h('tr', {}, h('th', {}, 'Quantity'), h('td', {}, String(o.quantity))))));
    emit('orderOpened', { order: o.order, first: index === 0 });
  };
  const cell = (...c) => h('td', { style: 'padding:4px 10px;border-bottom:1px solid #eef1f4' }, ...c);
  const table = h('table#noisy-orders', { style: 'border-collapse:collapse' },
    h('thead', {}, h('tr', {}, ['Order', 'Material', 'Stage', ''].map((t) => h('th', { style: 'text-align:left;padding:4px 10px' }, t)))),
    h('tbody', {}, orders.map((o, i) => h('tr', {},
      cell(o.order), cell(o.material), cell(o.stage),
      cell(h('button.btn', { type: 'button', onClick: () => openOrder(o, i) }, 'Open'))))));

  // ---- notes (server-side, shared by every test of a run) ----
  const notes = h('ul#notes');
  const noteInput = h('input#noteInput', { name: 'note', style: 'padding:5px 8px' });
  const showNotes = (list) => notes.replaceChildren(...(list.length ? list.map((n) => h('li', {}, n.text)) : [h('li.empty', {}, 'No notes yet')]));
  const refreshNotes = async () => showNotes((await api('/api/notes', { auth: false })).body?.value ?? []);
  const addNote = async () => {
    const text = noteInput.value.trim();
    if (!text) return;
    const res = await api('/api/notes', { method: 'POST', auth: false, body: { text } });
    if (res.status === 201) { noteInput.value = ''; emit('noteAdded', { text }); }
    await refreshNotes();
  };
  noteInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') addNote(); });

  // ---- slow report ----
  const report = h('p#report-status', { role: 'status' }, 'No report yet');
  const runReport = async () => {
    report.textContent = 'Report running…';
    await sleep(Number(scenario.reportMs ?? 3000));
    report.textContent = 'Report ready';
    emit('reportDone');
  };

  main.append(
    h('h1', {}, 'Noisy page'),
    h('p', {}, 'Open an order, keep notes, run the daily report. The console is noisy here.'),
    h('h2', {}, 'Orders'),
    table,
    panel,
    h('h2', {}, 'Notes'),
    notes,
    h('div.actions', {}, h('label', { for: 'noteInput' }, 'Note '), noteInput, ' ', h('button.btn#add-note', { type: 'button', onClick: addNote }, 'Add note')),
    h('h2', {}, 'Daily report'),
    h('div.actions', {},
      h('button.btn#run-report', { type: 'button', onClick: runReport }, 'Run report'), ' ',
      h('button.btn#trigger-crash', { type: 'button', onClick: () => { emit('crashTriggered'); throw new Error(CRASH); } }, 'Trigger crash')),
    report,
  );
  refreshNotes();

  // ---- an onboarding tour that covers the page until it has been seen once ----
  if (scenario.tour && localStorage.getItem('mini-ops.tourSeen') !== '1') {
    const overlay = h('div.tour-overlay', { style: 'position:fixed;inset:0;background:rgba(20,30,40,.55);display:flex;align-items:center;justify-content:center;z-index:50' },
      h('div', { role: 'dialog', 'aria-label': 'Welcome tour', style: 'background:#fff;padding:20px 24px;border-radius:8px;max-width:360px' },
        h('h2', {}, 'Welcome tour'),
        h('p', {}, 'Take a quick tour of the noisy page.'),
        h('button.btn', { type: 'button', onClick: () => { localStorage.setItem('mini-ops.tourSeen', '1'); overlay.remove(); } }, 'Skip tour')));
    document.body.append(overlay);
    emit('tourShown');
  }
  emit('noisyLoaded', { consoleError: !!scenario.consoleError, pageError: !!scenario.pageError });
}
