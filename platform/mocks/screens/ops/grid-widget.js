// A dashboard grid widget: DOM header + canvas body fed by the WebSocket feed, projected by the
// widget's (server-side, shared) column layout and filtered by its (server-side, shared) filter.
import { emit, h, scenario } from '../../app.js';
import { api, openFeed } from '../../client.js';
import { openActionMenu } from './actions.js';
import { canvasTable, closeContextMenu, contextMenu } from './common.js';
import { openAdvancedFilter, openColumnOptions } from './filters.js';

export function mountGridWidget(container, widget, panel) {
  const title = h('span.widget-header__title', {}, widget.name);
  const funnel = h('button.icon-btn.table-widget__header--filter--rule-builder', { 'aria-label': 'Advanced filter', title: 'Advanced filter' }, '⛃');
  const menuButton = h('button.icon-btn.widget-header__menu', { 'aria-label': 'Widget menu' }, '⋯');
  const body = h('div.widget-body');
  const pagination = h('div.pagination__info', {}, '');
  // Row count is drawn by CSS from data-rows so the title's text stays the widget name alone.
  container.replaceChildren(h('div.widget-header', { style: 'position:relative' }, title, funnel, menuButton), body, pagination);

  let close = () => {};
  let meta = null;

  async function load() {
    close();
    closeContextMenu();
    body.replaceChildren(h('div.data-table__skeleton'));
    pagination.textContent = '';
    const { body: m } = await api(`/api/ops/widgets/${widget.id}`);
    meta = m;
    const attrs = meta.columns.map((c) => meta.attributes[c]).filter(Boolean);
    const keyAttr = meta.key ?? (widget.entity === 'PO' ? 'purchase_order_number' : 'sales_order_number');
    const select = [...new Set([...attrs, keyAttr])];
    const rows = new Map();
    let table = null;
    const toCells = () => [...rows.values()].sort((a, b) => a.id.localeCompare(b.id));
    const draw = () => {
      const list = toCells();
      if (!list.length) {
        body.replaceChildren(h('div.empty-state', {}, 'No results were found'));
        table = null;
      } else {
        if (!table || !body.contains(table.el)) {
          table = canvasTable({
            columns: meta.columns,
            paintDelayMs: Number(scenario.blankMs ?? 0),
            onDblClick: (i) => {
              const row = toCells()[i];
              if (!row) { panel.clear(); emit('bareCanvasClick'); return; }
              emit('rowOpened', { widget: widget.id, key: row.attrs[keyAttr] });
              panel.open(row.id, row.attrs[keyAttr]);
            },
            onContextMenu: (i, e) => {
              const row = toCells()[i];
              if (!row) return;
              emit('contextMenu', { widget: widget.id, key: row.attrs[keyAttr] });
              contextMenu(e.clientX, e.clientY, [['Show Actions', () => { emit('showActions', { widget: widget.id, key: row.attrs[keyAttr] }); openActionMenu(row.id, row.attrs[keyAttr]); }], ['Follow', () => emit('follow', { key: row.attrs[keyAttr] })]]);
            },
          });
          body.replaceChildren(table.el);
        }
        table.setRows(list.map((r) => meta.columns.map((c) => r.attrs[meta.attributes[c]] ?? '')));
      }
      pagination.textContent = `Row ${list.length ? 1 : 0} - ${Math.min(list.length, 8)} out of ${list.length}`;
      title.setAttribute('data-rows', `${list.length} rows`);
    };
    let completed = false;
    close = openFeed(`widget/${widget.id}?$select=${select.join(',')}`, (message) => {
      if (message.target === 'Rows') {
        const attrs = {};
        for (const [k, v] of Object.entries(message.item.document.Attributes)) attrs[k] = v.Value;
        rows.set(message.item.documentId, { id: message.item.documentId, attrs });
        if (completed) draw();
      }
      if (message.target === 'Completed') { completed = true; draw(); }
    });
  }

  funnel.addEventListener('click', () => meta && openAdvancedFilter(meta, load));
  menuButton.addEventListener('click', () => {
    const existing = container.querySelector('.widget-menu');
    if (existing) return existing.remove();
    const menu = h('div.widget-menu.dropdown-menu', { style: 'position:absolute;right:0;top:30px' },
      h('div.dropdown-item', { onClick: () => { menu.remove(); meta && openColumnOptions(meta, load); } }, 'Column options'),
      h('div.dropdown-item', { onClick: () => { menu.remove(); load(); } }, 'Refresh'));
    container.querySelector('.widget-header').append(menu);
  });
  load();
  let refresh;
  // A live grid repaints when its feed changes; `gridRefreshMs` also closes any open context menu.
  if (scenario.gridRefreshMs) refresh = setInterval(() => { if (document.querySelector('.context-menu')) { closeContextMenu(); emit('menuClosedByRefresh'); } }, Number(scenario.gridRefreshMs));
  // dispose(): close the feed when the widget leaves the page (a dashboard switch), so a widget
  // that is gone never keeps pushing rows with its own column projection.
  return { reload: load, dispose: () => { close(); clearInterval(refresh); } };
}
