import { emit, h, scenario, shell } from '../app.js';

const WIDGETS = [
  { title: 'Sales Orders', total: 12, rows: [['SO-10001', '102011', 'Pending Confirmation'], ['SO-10002', '102047', 'Order Confirmed'], ['SO-10003', '102083', 'In Transit'], ['SO-10004', '102019', 'Delivered'], ['SO-10005', '102055', 'Order Confirmed']] },
  { title: 'Sales Orders Archive', total: 230, rows: [['SO-09001', '102011', 'Delivered'], ['SO-09002', '102047', 'Delivered'], ['SO-09003', '102083', 'Closed'], ['SO-09004', '102019', 'Delivered'], ['SO-09005', '102055', 'Closed']] },
  { title: 'Purchase Orders', total: 8, rows: [['PO-20001', '102011', 'Confirmed'], ['PO-20002', '102047', 'Not Confirmed'], ['PO-20003', '102083', 'Delivered'], ['PO-20004', '102019', 'Confirmed']] },
];

/**
 * A dashboard of three widgets with NO test ids. Two widget titles share a prefix
 * ("Sales Orders" / "Sales Orders Archive"), which is what breaks a loose text match.
 * Scenarios: `shuffle` randomises the widget order; `noActions` empties the row-actions menu.
 */
export function renderDashboard() {
  document.title = 'Mini Ops — Dashboard';
  const main = shell('/dashboard');
  const widgets = [...WIDGETS];
  // A shuffle that always changes the order, so code that relies on widget positions cannot pass by luck.
  if (scenario.shuffle) {
    do widgets.sort(() => Math.random() - 0.5);
    while (widgets.every((w, i) => w === WIDGETS[i]));
  }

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
    h('div.widget-grid', {}, widgets.map(renderWidget)),
    h('div#row-detail'),
  );
}

function renderWidget(widget) {
  const funnel = h('button.icon-btn.widget__filter-button', { 'aria-label': 'Advanced filter' }, '⛃');
  funnel.addEventListener('click', () => {
    funnel.setAttribute('aria-pressed', 'true');
    emit('filterOpened', { widget: widget.title });
  });
  funnel.addEventListener('mouseenter', () => {
    const tip = h('div.tooltip', { role: 'tooltip', style: 'top:-28px;right:0' }, `Advanced filter for ${widget.title}`);
    funnel.parentElement.append(tip);
    emit('tooltip', { widget: widget.title });
  });
  funnel.addEventListener('mouseleave', () => funnel.parentElement.querySelector('.tooltip')?.remove());

  return h('app-widget-container', {},
    h('div.widget-header', { style: 'position:relative' }, h('span.widget-header__title', {}, widget.title), funnel),
    h('table.widget-table', {},
      h('tr', {}, h('th', {}, 'Order'), h('th', {}, 'Material'), h('th', {}, 'Stage')),
      widget.rows.map(([order, material, stage]) => {
        const row = h('tr.row', {}, h('td', {}, order), h('td', {}, material), h('td', {}, stage));
        row.addEventListener('dblclick', () => {
          document.getElementById('row-detail').replaceChildren(h('p.row-detail', {}, `Opened ${order}`));
          emit('rowOpened', { widget: widget.title, order });
        });
        row.addEventListener('contextmenu', (e) => {
          e.preventDefault();
          openContextMenu(e.clientX, e.clientY, widget.title, order);
        });
        return row;
      })),
    h('div.pagination__info', {}, `Row 1 - ${widget.rows.length} out of ${widget.total}`),
  );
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
