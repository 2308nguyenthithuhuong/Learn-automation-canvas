import { emit, h, scenario, shell, sleep } from '../app.js';

// Order Management dashboard: three widgets, each a data grid painted on <canvas> (DOM column
// headers, pixel rows), with a working Advanced Filter per widget, a shared details panel that a
// double-click opens, a right-click context menu and wheel scrolling. The widgets carry NO test
// ids, and two titles share a prefix ("Sales Orders" / "Sales Orders Archive"), which is what
// breaks a loose text match. Scenarios: `shuffle` randomises the widget order; `noActions` empties
// the row-actions menu; `skeletonMs` (250) is how long each grid shows its loading skeleton;
// `panelDelayMs` (150) is how long the details panel loads. All data is generated here.

export const DASH_ROW_HEIGHT = 25;
const VISIBLE_ROWS = 5;
const COLUMNS = [
  { name: 'Order', key: 'order', width: 82 },
  { name: 'Material', key: 'material', width: 64 },
  { name: 'Stage', key: 'stage', width: 130 },
];
const SO_STAGES = ['Pending Confirmation', 'Order Confirmed', 'In Production', 'In Transit', 'Delivered'];
const PO_STAGES = ['Confirmed', 'Not Confirmed', 'In Production', 'Delivered'];
const MATERIALS = ['102011', '102047', '102083', '102019', '102055'];
const PLANTS = ['A301', 'A310', 'B200', 'C100'];
const PARTIES = ['Aster Clinic', 'Birch Labs', 'Cedar Health', 'Dune Medical', 'Ember Care'];
const SUPPLIERS = ['Supplier North', 'Supplier East', 'Supplier South', 'Supplier West'];
const DESCRIPTIONS = { 102011: 'Valve Assembly V2', 102047: 'Sensor Module S8', 102083: 'Filter Cartridge 50', 102019: 'Pump Housing PH', 102055: 'Control Board CB4' };
const COUNTRIES = ['DE', 'FR', 'IT', 'ES', 'NL'];

function rowsOf(format, count, stages, first) {
  return Array.from({ length: count }, (_, i) => {
    const [order, material, stage] = first[i] ?? [format(i), MATERIALS[(i * 3) % MATERIALS.length], stages[(i * 7) % stages.length]];
    return { order, material, stage, index: i };
  });
}
const WIDGETS = [
  { title: 'Sales Orders', type: 'SO', rows: rowsOf((i) => `SO-${10001 + i}`, 12, SO_STAGES, [['SO-10001', '102011', 'Pending Confirmation'], ['SO-10002', '102047', 'Order Confirmed'], ['SO-10003', '102083', 'In Transit'], ['SO-10004', '102019', 'Delivered'], ['SO-10005', '102055', 'Order Confirmed']]) },
  { title: 'Sales Orders Archive', type: 'SO', rows: rowsOf((i) => `SO-0${9001 + i}`, 230, ['Delivered', 'Closed'], [['SO-09001', '102011', 'Delivered'], ['SO-09002', '102047', 'Delivered'], ['SO-09003', '102083', 'Closed'], ['SO-09004', '102019', 'Delivered'], ['SO-09005', '102055', 'Closed']]) },
  { title: 'Purchase Orders', type: 'PO', rows: rowsOf((i) => `PO-${20001 + i}`, 8, PO_STAGES, [['PO-20001', '102011', 'Confirmed'], ['PO-20002', '102047', 'Not Confirmed'], ['PO-20003', '102083', 'Delivered'], ['PO-20004', '102019', 'Confirmed']]) },
];

const PROPERTIES = ['Order', 'Material', 'Stage'];
const OPERATORS = ['Contains', 'Is', 'Is not', 'Starts with'];
const matches = (row, rule) => {
  const value = String(row[COLUMNS.find((c) => c.name === rule.property).key]).toLowerCase();
  const wanted = String(rule.value ?? '').trim().toLowerCase();
  switch (rule.operator) {
    case 'Is': return value === wanted;
    case 'Is not': return value !== wanted;
    case 'Starts with': return value.startsWith(wanted);
    default: return value.includes(wanted);
  }
};

export function renderDashboard() {
  document.title = 'Mini Ops — Dashboard';
  const main = shell('/dashboard');
  const widgets = [...WIDGETS];
  // A shuffle that always changes the order, so code that relies on widget positions cannot pass by luck.
  if (scenario.shuffle) {
    do widgets.sort(() => Math.random() - 0.5);
    while (widgets.every((w, i) => w === WIDGETS[i]));
  }
  const panel = detailsPanel();

  main.append(
    h('h1', {}, 'Order Management'),
    h('div.widget-header', {},
      h('input', { placeholder: 'Search orders…', style: 'width:260px;padding:5px 8px' }),
      h('button.btn', { onClick: openSearch }, 'Search'),
      h('button.btn', { onClick: (e) => openRowActions(e.currentTarget) }, 'Row actions'),
      h('button.btn.btn-outline-secondary', { onClick: () => emit('toolbarActions') }, 'Actions'),
      h('button.btn#Action_export', { onClick: () => emit('export') }, 'Export'),
      h('button.btn#Action_refresh', { onClick: () => emit('refresh') }, 'Refresh'),
      h('button.btn#Action_admin_reset', { style: 'display:none' }, 'Reset all'),
    ),
    h('div.dashboard-layout', {},
      h('div.widget-grid', {}, widgets.map((w) => renderWidget(w, panel))),
      panel.el),
  );
}

function renderWidget(widget, panel) {
  let rules = [];
  let rows = widget.rows;
  let scroll = 0;
  let selected = null;
  let painted = false;

  const funnel = h('button.icon-btn.widget__filter-button', { 'aria-label': 'Advanced filter' }, '⛃');
  const summary = h('div.filter-summary');
  const header = h('table.table-header', {}, h('tr', {}, COLUMNS.map((c) => h('th', { style: `width:${c.width}px` }, h('span.header-item__label', {}, c.name)))));
  const width = COLUMNS.reduce((n, c) => n + c.width, 0);
  const height = VISIBLE_ROWS * DASH_ROW_HEIGHT;
  const canvas = h('canvas', { width, height, style: `width:${width}px;height:${height}px` });
  const sheet = h('div.canvas-sheet', {}, h('div.data-table__skeleton', { style: `height:${height}px` }));
  const table = h('div.data-table', {}, header, sheet);
  const pagination = h('div.pagination__info', {}, '');
  const filterBox = h('div.widget-filter', { hidden: true });
  const container = h('app-widget-container', {},
    h('div.widget-header', { style: 'position:relative' }, h('span.widget-header__title', {}, widget.title), funnel),
    summary, table, pagination, filterBox);

  function updatePagination() {
    pagination.textContent = rows.length
      ? `Row ${scroll + 1} - ${Math.min(rows.length, scroll + VISIBLE_ROWS)} out of ${rows.length}`
      : 'Row 0 - 0 out of 0';
  }
  function paint() {
    if (!painted) return;
    if (!rows.length) {
      sheet.replaceChildren(h('div.empty-state', { style: `height:${height}px` }, 'No results were found'));
      return;
    }
    if (!sheet.contains(canvas)) sheet.replaceChildren(canvas);
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.font = '12px Segoe UI, Arial, sans-serif';
    for (let r = 0; r < VISIBLE_ROWS && scroll + r < rows.length; r += 1) {
      const row = rows[scroll + r];
      ctx.fillStyle = row === selected ? '#d6e8fb' : r % 2 ? '#f5f7fa' : '#ffffff';
      ctx.fillRect(0, r * DASH_ROW_HEIGHT, canvas.width, DASH_ROW_HEIGHT);
      ctx.fillStyle = '#1f2933';
      let x = 0;
      for (const c of COLUMNS) {
        ctx.fillText(String(row[c.key]), x + 7, r * DASH_ROW_HEIGHT + 16.5, c.width - 10);
        x += c.width;
      }
    }
  }
  function rowAt(event) {
    const rect = canvas.getBoundingClientRect();
    const visual = Math.floor((event.clientY - rect.top) / DASH_ROW_HEIGHT);
    return visual >= 0 && visual < VISIBLE_ROWS ? rows[scroll + visual] ?? null : null;
  }
  canvas.addEventListener('click', (e) => { const row = rowAt(e); if (row) { selected = row; paint(); } });
  canvas.addEventListener('dblclick', (e) => {
    const row = rowAt(e);
    if (!row) return;
    selected = row;
    paint();
    panel.open(widget, row);
    emit('rowOpened', { widget: widget.title, order: row.order });
  });
  canvas.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    const row = rowAt(e);
    if (!row) return;
    selected = row;
    paint();
    openContextMenu(e.clientX, e.clientY, widget.title, row.order);
  });
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    scroll = Math.max(0, Math.min(Math.max(0, rows.length - VISIBLE_ROWS), scroll + Math.sign(e.deltaY)));
    updatePagination();
    paint();
  }, { passive: false });

  function apply(next) {
    rules = next;
    rows = widget.rows.filter((row) => rules.every((rule) => matches(row, rule)));
    scroll = 0;
    if (selected && !rows.includes(selected)) selected = null;
    summary.textContent = rules.map((r) => `${r.property} ${r.operator.toLowerCase()} "${r.value}"`).join(' and ');
    funnel.classList.toggle('is-active', rules.length > 0);
    updatePagination();
    paint();
    emit('widgetFilterApplied', { widget: widget.title, rules, rows: rows.length });
  }

  funnel.addEventListener('click', () => {
    funnel.setAttribute('aria-pressed', 'true');
    emit('filterOpened', { widget: widget.title });
    if (filterBox.hidden) openFilter(); else filterBox.hidden = true;
  });
  funnel.addEventListener('mouseenter', () => {
    const tip = h('div.tooltip', { role: 'tooltip', style: 'top:-28px;right:0' }, `Advanced filter for ${widget.title}`);
    funnel.parentElement.append(tip);
    emit('tooltip', { widget: widget.title });
  });
  funnel.addEventListener('mouseleave', () => funnel.parentElement.querySelector('.tooltip')?.remove());

  /** The rule builder: property / operator / value per rule, AND-ed. Apply filters the grid. */
  function openFilter() {
    const draft = rules.map((r) => ({ ...r }));
    if (!draft.length) draft.push({ property: 'Order', operator: 'Contains', value: '' });
    const list = h('div.widget-filter__rules');
    const applyButton = h('button.btn.btn-primary', { type: 'button', onClick: () => { apply(draft.filter((r) => String(r.value ?? '').trim())); filterBox.hidden = true; } }, 'Apply');
    const select = (options, value, onChange, label) => {
      const el = h('select.form-select', { 'aria-label': label }, options.map((o) => h('option', { value: o, selected: o === value || null }, o)));
      el.addEventListener('change', () => onChange(el.value));
      return el;
    };
    const draw = () => list.replaceChildren(...draft.map((rule, i) => {
      const value = h('input.form-control', { type: 'text', placeholder: 'Value', 'aria-label': 'Value', value: rule.value ?? '' });
      value.addEventListener('input', () => { rule.value = value.value; });
      value.addEventListener('keydown', (e) => { if (e.key === 'Enter') applyButton.click(); });
      return h('div.widget-filter__rule', {},
        select(PROPERTIES, rule.property, (v) => { rule.property = v; }, 'Property'),
        select(OPERATORS, rule.operator, (v) => { rule.operator = v; }, 'Operator'),
        value,
        h('button.btn.icon-btn.widget-filter__remove', { type: 'button', 'aria-label': 'Remove rule', onClick: () => { draft.splice(i, 1); draw(); } }, '✕'));
    }));
    draw();
    filterBox.replaceChildren(
      h('div.widget-filter__title', {}, 'Advanced filter'),
      list,
      h('div.widget-filter__footer', {},
        h('button.btn.btn-link', { type: 'button', onClick: () => { draft.push({ property: 'Stage', operator: 'Is', value: '' }); draw(); } }, '+ Add rule'),
        h('span', { style: 'flex:1' }),
        h('button.btn', { type: 'button', onClick: () => { apply([]); filterBox.hidden = true; } }, 'Clear'),
        applyButton));
    filterBox.hidden = false;
    filterBox.querySelector('input')?.focus();
  }

  updatePagination();
  setTimeout(() => { painted = true; paint(); }, Number(scenario.skeletonMs ?? 250));
  return container;
}

/** The details panel the grids share: header (order key), #row-detail, tabs, sections. */
function detailsPanel() {
  const subject = h('span', {}, 'Please select a row');
  const status = h('p.row-detail#row-detail');
  const tabs = h('div.detail-tabs-area__tabs');
  const body = h('div.details-panel__body');
  const el = h('div.details-panel.dashboard-details', {}, h('div.details-panel__header', {}, subject), status, tabs, body);
  let current = null;
  let active = 'Details';

  function drawTabs() {
    tabs.replaceChildren(...['Details', 'Alerts', 'Comments'].map((name) => {
      const count = name === 'Alerts' && current.alerts.length ? current.alerts.length : null;
      const tab = h('span.detail-tabs-area__tabs--title', { class: `detail-tabs-area__tabs--title${active === name ? ' selected' : ''}`, 'data-count': count, style: 'cursor:pointer' }, name);
      tab.addEventListener('click', () => { active = name; drawTabs(); drawBody(); });
      return tab;
    }));
  }
  function drawBody() {
    if (active === 'Details') {
      body.replaceChildren(...current.sections.map((section) => {
        const collapse = h('div.panel-collapse', { style: section.open ? '' : 'display:none' },
          h('table', {}, section.fields.map(([label, value]) => h('tr', {}, h('th', {}, label), h('td', {}, value)))));
        const toggle = h('button.accordion-toggle.btn', { type: 'button', 'aria-expanded': String(section.open), style: 'width:100%;text-align:left;border:0' }, section.title);
        toggle.addEventListener('click', () => {
          section.open = !section.open;
          toggle.setAttribute('aria-expanded', String(section.open));
          collapse.style.display = section.open ? '' : 'none';
        });
        return h('div.panel.card', { style: 'margin:6px 8px' }, toggle, collapse);
      }));
    } else if (active === 'Alerts') {
      body.replaceChildren(current.alerts.length
        ? h('div.alert-area', {}, current.alerts.map((a) => h('div.alert-area__alert-card', { style: 'border:1px solid #e3e8ee;border-radius:6px;margin:6px 12px;padding:6px 10px' },
            h('div.alert-area__alert-card__alert-information--title', { style: 'font-weight:600' }, a.code),
            h('div.alert-area__alert-card__alert-information--description', {}, a.description),
            h('div.alert-area__alert-card__alert-information--severity--title', { 'data-severity': a.severity }, a.severity))))
        : h('div.noAlerts', { style: 'padding:12px' }, 'No alerts'));
    } else {
      body.replaceChildren(h('div.noComments', { style: 'padding:12px' }, 'No comments'));
    }
  }

  async function open(widget, row) {
    subject.textContent = row.order;
    status.textContent = `Opened ${row.order}`;
    body.replaceChildren(h('div.details-panel__skeleton'));
    tabs.replaceChildren();
    const mine = (current = describe(widget, row));
    await sleep(Number(scenario.panelDelayMs ?? 150));
    if (current !== mine) return;
    drawTabs();
    drawBody();
  }
  return { el, open };
}

function describe(widget, row) {
  const i = row.index;
  const so = widget.type === 'SO';
  const day = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
  const alerts = [];
  if (row.stage === 'Pending Confirmation' || row.stage === 'Not Confirmed') alerts.push({ code: 'PEND-CONF', severity: 'Info', description: 'Pending confirmation' });
  if (so && !['Delivered', 'Closed'].includes(row.stage) && i % 3 === 0) alerts.push({ code: 'DUE-SOON', severity: 'Medium', description: 'Requested delivery date is less than one month away' });
  return {
    alerts,
    sections: [
      { title: 'General Information', open: true, fields: [
        [so ? 'Sales Order Number' : 'Purchase Order Number', row.order], ['Active Stage', row.stage],
        [so ? 'Customer' : 'Supplier', so ? PARTIES[i % PARTIES.length] : SUPPLIERS[i % SUPPLIERS.length]], ['Requested Date', day(10 + i * 3)]] },
      { title: 'Quantities', open: true, fields: [['Material Number', row.material], ['Item Description', DESCRIPTIONS[row.material] ?? ''], ['Plant', PLANTS[i % PLANTS.length]], ['Quantity', String(100 + ((i * 53) % 900))]] },
      { title: 'Logistics', open: false, fields: [['Ship-To Country', COUNTRIES[i % COUNTRIES.length]], ['Transport Mode', ['Road', 'Air', 'Sea'][i % 3]], ['Incoterms', ['DAP', 'FCA', 'EXW'][i % 3]]] },
    ],
  };
}

function openContextMenu(x, y, widget, order) {
  document.querySelector('.context-menu')?.remove();
  const menu = h('div.context-menu', { style: `left:${x}px;top:${y}px` },
    h('a', { href: '#', onClick: (e) => { e.preventDefault(); emit('showActions', { widget, order }); menu.remove(); } }, 'Show Actions'),
    h('a', { href: '#', onClick: (e) => { e.preventDefault(); menu.remove(); } }, 'Copy order number'));
  document.body.append(menu);
  emit('contextMenu', { widget, order });
  setTimeout(() => document.addEventListener('click', () => menu.remove(), { once: true }), 0);
}

function openSearch() {
  const close = () => backdrop.remove();
  const backdrop = h('div.backdrop', {},
    h('div.modal-card', { role: 'dialog', 'aria-modal': 'true' },
      h('div.modal-card__header', {}, h('span.modal-card__title', {}, 'Global Search'), h('button.btn', { onClick: close }, 'Close')),
      h('div.modal-card__body', {}, h('input', { placeholder: 'Order number', style: 'width:100%;padding:6px' }))));
  document.body.append(backdrop);
}

function openRowActions(anchor) {
  document.querySelector('.action-menu')?.remove();
  const rect = anchor.getBoundingClientRect();
  const menu = h('div.context-menu.action-menu', { role: 'menu', style: `left:${rect.left}px;top:${rect.bottom + 4}px` });
  // The menu mounts its content a beat after it opens, like a real lazy-loaded menu.
  setTimeout(() => {
    if (scenario.noActions) {
      menu.append(h('h3', { style: 'margin:6px 12px;font-size:14px' }, 'No available actions'),
        h('div.action-menu__locked', {}, '🔒 Mark as prioritized'));
    } else {
      menu.append(
        h('button.action-menu__item#Action_mark_prioritized', { onClick: () => { emit('action', { id: 'mark_prioritized' }); menu.remove(); } }, 'Mark as prioritized'),
        h('button.action-menu__item#Action_add_comment', { onClick: () => { emit('action', { id: 'add_comment' }); menu.remove(); } }, 'Add comment'));
    }
  }, 400);
  document.body.append(menu);
}
