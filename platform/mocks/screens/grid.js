import { emit, h, scenario, shell, sleep } from '../app.js';

const ROW_HEIGHT = 25;
const COL_WIDTH = 140;
const VISIBLE_ROWS = 8;
const VISIBLE_COLS = 5;
const STAGES = ['Pending Confirmation', 'Order Confirmed', 'In Production', 'In Transit', 'Delivered'];
const PLANTS = ['A301', 'A310', 'B200', 'C100'];

const BASE_COLUMNS = [
  { name: 'Sales Order Number', key: 'order', help: 'Sales Order Number: the order key shown in the details panel.' },
  { name: 'Material Number', key: 'material', help: 'Material Number: the ordered material.' },
  { name: 'Plant', key: 'plant', help: 'Plant: where the order is fulfilled.' },
  { name: 'Active Stage', key: 'stage', help: 'Active Stage: the stage the order is currently in.' },
  { name: 'Quantity', key: 'quantity', help: 'Quantity: requested quantity.' },
];
const WIDE_COLUMNS = [
  { name: 'Requested Date', key: 'requested' }, { name: 'Confirmed Date', key: 'confirmed' },
  { name: 'Customer', key: 'customer' }, { name: 'Country', key: 'country' }, { name: 'Created By', key: 'createdBy' },
];

/**
 * A data grid painted on <canvas>, like many enterprise grids: column headers are real DOM, rows
 * are pixels. Double-click opens the details panel (real DOM); right-click opens a context menu.
 *
 * Scenario knobs: rows (8), skeletonMs (600), blankMs (0: canvas visible but not painted yet),
 * panelDelayMs (0: the details panel shows "Loading…" this long before the row's values),
 * detach (the grid refreshes every second, which closes an open context menu),
 * wide (extra columns, horizontal scroll), popover (header hover popover that covers the toolbar).
 * The canvas always has room for 8 rows, so on a short result most of it is empty space.
 * A device scale factor other than 1 shrinks the grid (zoom 0.8), so fixed 25 px offsets miss.
 */
export async function renderGrid() {
  document.title = 'Mini Ops — Grid';
  const main = shell('/grid');
  const total = Math.max(0, Math.min(60, Number(scenario.rows ?? 8)));
  const columns = scenario.wide ? [...BASE_COLUMNS, ...WIDE_COLUMNS] : BASE_COLUMNS;
  const data = Array.from({ length: total }, (_, i) => ({
    order: `SO-${10001 + i}`,
    material: `1020${String(((i * 37) % 90) + 10)}`,
    plant: PLANTS[i % PLANTS.length],
    stage: STAGES[i % STAGES.length],
    quantity: String(100 + ((i * 53) % 900)),
    requested: `2026-12-${String((i % 28) + 1).padStart(2, '0')}`,
    confirmed: i % 3 ? `2026-12-${String((i % 28) + 2).padStart(2, '0')}` : '',
    customer: `Customer ${String.fromCharCode(65 + (i % 26))}`,
    country: ['DE', 'VN', 'US', 'CH'][i % 4],
    createdBy: 'system',
  }));

  let scrollRow = 0;
  let scrollCol = 0;
  let selected = -1;
  let painted = false;

  const subject = h('span', {}, 'Please select a row');
  const fields = h('table');
  const panel = h('div.details-panel', {}, h('div.details-panel__header', {}, subject), fields);
  const header = h('table.table-header');
  const body = h('div.data-table__skeleton');
  const dataTable = h('div.data-table', { style: 'overflow:visible' }, header, body);
  if (window.devicePixelRatio !== 1) dataTable.style.zoom = '0.8';
  const pagination = h('div.pagination__info', {}, 'Loading…');

  main.append(
    h('h1', {}, 'Sales order items'),
    h('div.grid-toolbar', {},
      h('button.btn', { onClick: () => emit('exportClicked') }, 'Export'),
      h('button.btn', { onClick: () => emit('refreshClicked') }, 'Refresh')),
    h('div.grid-layout', {},
      h('app-widget-container', {},
        h('div.widget-header', {}, h('span.widget-header__title', {}, 'Sales Order Items')),
        dataTable, pagination),
      panel),
  );
  drawHeader();

  await sleep(Number(scenario.skeletonMs ?? 600));
  if (!total) {
    body.replaceWith(h('div.empty-state', {}, 'No results were found'));
    pagination.textContent = 'Row 0 - 0 out of 0';
    return;
  }
  const canvas = h('canvas', { width: VISIBLE_COLS * COL_WIDTH, height: VISIBLE_ROWS * ROW_HEIGHT });
  const sheet = h('div.canvas-sheet', {}, canvas);
  body.replaceWith(sheet);
  pagination.textContent = `Row 1 - ${Math.min(total, VISIBLE_ROWS)} out of ${total}`;
  // The canvas is on screen (and "visible" to Playwright) before anything is drawn on it.
  setTimeout(() => { painted = true; paint(); }, Number(scenario.blankMs ?? 0));
  // A live grid repaints when its feed pushes an update — and the repaint closes any open context menu.
  if (scenario.detach) {
    setInterval(() => {
      if (!painted) return;
      paint();
      if (document.querySelector('.context-menu')) { document.querySelector('.context-menu').remove(); emit('menuClosedByRefresh'); }
    }, 1000);
  }

  function drawHeader() {
    header.replaceChildren(h('tr', {}, columns.slice(scrollCol, scrollCol + VISIBLE_COLS).map((col) => {
      const th = h('th', {}, col.name);
      if (scenario.popover && col.help) {
        th.addEventListener('mouseenter', () => {
          // A child of the header cell, so hovering the popover keeps the header "hovered".
          th.append(h('div.popover', { role: 'tooltip', style: `left:${-th.offsetLeft}px` }, col.help));
        });
        th.addEventListener('mouseleave', () => th.querySelector('.popover')?.remove());
      }
      return th;
    })));
  }

  function paint() {
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (!painted) return;
    ctx.font = '13px Segoe UI, Arial, sans-serif';
    for (let r = 0; r < Math.min(VISIBLE_ROWS, total - scrollRow); r += 1) {
      const index = scrollRow + r;
      ctx.fillStyle = index === selected ? '#d6e8fb' : r % 2 ? '#f7f9fb' : '#ffffff';
      ctx.fillRect(0, r * ROW_HEIGHT, canvas.width, ROW_HEIGHT);
      ctx.fillStyle = '#1f2933';
      columns.slice(scrollCol, scrollCol + VISIBLE_COLS).forEach((col, c) => {
        ctx.fillText(data[index][col.key], c * COL_WIDTH + 8, r * ROW_HEIGHT + 17, COL_WIDTH - 12);
      });
    }
  }

  /** Which data row is under the pointer — measured against the canvas as it is drawn on screen. */
  function rowAt(event) {
    if (!painted) return -1;
    const rect = canvas.getBoundingClientRect();
    const visual = Math.floor((event.clientY - rect.top) / (rect.height / VISIBLE_ROWS));
    const index = scrollRow + visual;
    return visual >= 0 && index < total ? index : -1;
  }

  function openPanel(index) {
    if (index < 0) {
      subject.textContent = 'Please select a row';
      fields.replaceChildren();
      emit('bareCanvasClick');
      return;
    }
    selected = index;
    paint();
    const row = data[index];
    const delay = Number(scenario.panelDelayMs ?? 0);
    const show = () => {
      if (selected !== index) return;
      subject.textContent = row.order;
      fields.replaceChildren(...columns.map((col) => h('tr', {}, h('th', {}, col.name), h('td', {}, row[col.key]))));
    };
    if (delay) { subject.textContent = 'Loading…'; fields.replaceChildren(); setTimeout(show, delay); } else show();
    emit('rowOpened', { row: index, order: row.order });
  }

  canvas.addEventListener('dblclick', (e) => openPanel(rowAt(e)));
  canvas.addEventListener('click', (e) => {
    const index = rowAt(e);
    if (index >= 0) { selected = index; paint(); }
  });
  canvas.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    const index = rowAt(e);
    if (index >= 0) openContextMenu(e.clientX, e.clientY, index);
  });
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    if (e.deltaY) scrollRow = Math.max(0, Math.min(Math.max(0, total - VISIBLE_ROWS), scrollRow + Math.sign(e.deltaY) * 3));
    if (e.deltaX) scrollCol = Math.max(0, Math.min(columns.length - VISIBLE_COLS, scrollCol + Math.sign(e.deltaX) * 2));
    drawHeader();
    paint();
    emit('scrolled', { row: scrollRow, col: scrollCol });
    if (e.deltaY > 0) emit('scrolledDown', { row: scrollRow });
    if (e.deltaX > 0) emit('scrolledRight', { col: scrollCol });
  }, { passive: false });

  function openContextMenu(x, y, index) {
    document.querySelector('.context-menu')?.remove();
    const build = () => h('div.context-menu', { style: `left:${x}px;top:${y}px` },
      h('a', { href: '#', onClick: (ev) => { ev.preventDefault(); showActions(index); } }, 'Show Actions'),
      h('a', { href: '#', onClick: (ev) => { ev.preventDefault(); closeMenu(); } }, 'Copy order number'));
    const menu = build();
    document.body.append(menu);
    emit('contextMenu', { row: index, order: data[index].order });
    const closeMenu = () => menu.remove();
    setTimeout(() => document.addEventListener('click', (ev) => { if (!menu.contains(ev.target)) closeMenu(); }, { once: true }), 0);
  }

  function showActions(index) {
    document.querySelector('.context-menu')?.remove();
    const order = data[index].order;
    emit('showActions', { row: index, order });
    const close = () => backdrop.remove();
    const backdrop = h('div.backdrop', {},
      h('div.modal-card.action-menu', { role: 'dialog', 'aria-label': `Actions for ${order}` },
        h('div.modal-card__header', {}, h('span.modal-card__title', {}, `Actions for ${order}`), h('button.btn', { onClick: close }, 'Close')),
        h('div.modal-card__body', {},
          h('button.action-menu__item#Action_mark_prioritized', { onClick: () => { emit('action', { id: 'mark_prioritized', order }); close(); } }, 'Mark as prioritized'),
          h('button.action-menu__item#Action_add_comment', { onClick: () => { emit('action', { id: 'add_comment', order }); close(); } }, 'Add comment'))));
    document.addEventListener('keydown', function onKey(ev) { if (ev.key === 'Escape') { close(); document.removeEventListener('keydown', onKey); } });
    document.body.append(backdrop);
  }
}
