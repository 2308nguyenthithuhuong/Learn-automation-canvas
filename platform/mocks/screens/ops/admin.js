// Admin → Users: a small canvas table with NO pagination bar. Its rows paint a moment after the
// canvas appears (`usersPaintMs`), and with `wideUsers` it draws a horizontal scrollbar into the
// bottom of the canvas — what a pixel-based row count must not mistake for a row.
// Master data → Waiting Stage: a canvas table loaded over plain HTTP (not the feed), with a
// column-header filter popover.
import { emit, h, scenario } from '../../app.js';
import { api } from '../../client.js';
import { canvasTable, opsShell } from './common.js';

export async function renderOpsAdmin() {
  document.title = 'Mini Ops — Admin';
  const shell = await opsShell('/ops/admin/users');
  if (!shell) return;
  const { body } = await api('/api/ops/users');
  const users = body?.value ?? [];
  const table = canvasTable({
    columns: ['User', 'Roles', 'Status', 'Last login', 'Team'],
    paintDelayMs: Number(scenario.usersPaintMs ?? 800),
    scrollbar: !!scenario.wideUsers,
    onDblClick: (i) => { if (users[i]) { emit('userOpened', { user: users[i].user }); detail.textContent = `${users[i].user}: ${users[i].roles.join(', ')}`; } },
  });
  table.setRows(users.map((u) => [u.user, u.roles.join(', '), 'Active', '2026-11-01', 'Operations']));
  const detail = h('p.user-detail');
  shell.main.append(h('h1', {}, 'Users'), h('app-widget-container', {}, h('div.widget-header', {}, h('span.widget-header__title', {}, 'Users')), table.el), detail);
}

export async function renderOpsMasterdata() {
  document.title = 'Mini Ops — Master data';
  const shell = await opsShell('/ops/masterdata');
  if (!shell) return;
  const pagination = h('div.pagination__info');
  const table = canvasTable({ columns: ['Stage Name', 'Plant', 'Waiting Days'] });
  const container = h('app-widget-container', {}, h('div.widget-header', {}, h('span.widget-header__title', {}, 'Waiting Stage')), table.el, pagination);
  shell.main.append(h('h1', {}, 'Master data'), container);

  async function load(contains = '') {
    const { body } = await api(`/api/ops/masterdata/waiting-stage${contains ? `?contains=${encodeURIComponent(contains)}` : ''}`);
    const rows = body?.value ?? [];
    table.setRows(rows.map((r) => [r.stage_name, r.plant, String(r.waiting_days)]));
    pagination.textContent = `Row ${rows.length ? 1 : 0} - ${Math.min(rows.length, 8)} out of ${rows.length}`;
  }
  // Clicking a column header opens its filter popover (it does not sort).
  table.el.querySelector('table.table-header').addEventListener('click', (e) => {
    const th = e.target.closest('th');
    if (!th || th.querySelector('.column-filter')) return;
    const input = h('input.form-control', { type: 'text', placeholder: 'Contains…' });
    const pop = h('div.column-filter.popover', { style: 'position:absolute;top:30px;left:0;z-index:20;background:#fff;border:1px solid #c9d3dd;padding:8px' }, input,
      h('div', { style: 'display:flex;gap:6px;margin-top:6px' },
        h('button.btn', { onClick: (ev) => { ev.stopPropagation(); pop.remove(); load(); } }, 'Clear'),
        h('button.btn.btn-primary', { onClick: (ev) => { ev.stopPropagation(); pop.remove(); emit('columnFilter', { value: input.value }); load(input.value); } }, 'Apply')));
    th.style.position = 'relative';
    th.append(pop);
    input.focus();
  });
  load();
}
