// Ops dashboards: a role-scoped picker (items mount late), KPI tiles and grid widgets, and the row
// details panel. Trap (`dashboardRace`): switching right after boot lets the default dashboard's
// late load repaint over the one you chose — label and URL keep naming your choice.
import { emit, h, scenario, sleep } from '../../app.js';
import { api } from '../../client.js';
import { opsShell } from './common.js';
import { mountGridWidget } from './grid-widget.js';
import { createDetailsPanel } from './panel.js';

export async function renderOpsDashboard() {
  document.title = 'Mini Ops — Dashboards';
  const shell = await opsShell('/ops/dashboard');
  if (!shell) return;
  const bootAt = Date.now();
  const { body } = await api('/api/ops/dashboards');
  const dashboards = body?.value ?? [];
  const panel = createDetailsPanel();
  const area = h('div.dashboard-widgets', { style: 'display:grid;gap:16px' });
  const toggle = h('button.btn.dropdown-toggle', { 'aria-expanded': 'false' }, '');
  const menu = h('div.dropdown-menu', { style: 'display:none;position:absolute;z-index:30' });
  const picker = h('lib-dropdown.dashboard-picker', { style: 'position:relative;display:inline-block' }, toggle, menu);

  toggle.addEventListener('click', () => {
    const open = menu.style.display === 'none';
    menu.style.display = open ? 'block' : 'none';
    toggle.setAttribute('aria-expanded', String(open));
    menu.replaceChildren();
    if (open) setTimeout(() => menu.append(...dashboards.map((d) => h('a.dropdown-item', { onClick: () => choose(d.id, true) }, d.name))), 300);
  });

  shell.main.append(
    h('app-dashboard-overview', {}, h('div.dashboard-overview__controls', { style: 'display:flex;gap:10px;align-items:center;margin-bottom:12px' }, h('span', {}, 'Dashboard:'), picker)),
    h('div.grid-layout', {}, area, panel.el),
  );

  let mounted = [];
  function show(d) {
    for (const m of mounted) m.dispose();
    mounted = [];
    area.replaceChildren(...d.widgets.map((w) => {
      const container = h('app-widget-container', { 'data-widget-id': w.id });
      if (w.type === 'KpiWidget') {
        container.append(h('div.widget-header', {}, h('span.widget-header__title', {}, w.name)), h('div.kpi', { style: 'font-size:28px;font-weight:600' }, String(w.value ?? 7 + w.name.length)), h('div.kpi__caption', { 'aria-hidden': 'true' }));
      } else {
        mounted.push(mountGridWidget(container, w, panel));
      }
      return container;
    }));
  }

  async function choose(id, byUser) {
    const d = dashboards.find((x) => x.id === id) ?? dashboards[0];
    if (!d) { area.replaceChildren(h('div.empty-state', {}, 'No dashboard is assigned to this role')); return; }
    menu.style.display = 'none';
    toggle.setAttribute('aria-expanded', 'false');
    toggle.textContent = d.name;
    const url = new URL(location.href);
    url.searchParams.set('dashboardId', d.id);
    history.replaceState({}, '', url);
    panel.clear();
    show(d);
    emit('dashboardShown', { name: d.name, byUser });
    if (byUser && scenario.dashboardRace && Date.now() - bootAt < 2500) {
      // The default dashboard was still loading: it lands now, over the user's choice.
      await sleep(1800);
      show(dashboards.find((x) => x.id === body.default) ?? dashboards[0]);
      emit('dashboardOverwritten', { name: d.name });
    }
  }

  const requested = new URL(location.href).searchParams.get('dashboardId');
  await choose(requested && dashboards.some((d) => d.id === requested) ? requested : body?.default, false);
}
