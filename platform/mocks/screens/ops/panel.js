// The row details panel: the only place a canvas row's values are real DOM.
// Header (row key), action buttons, tabs (Details / Alerts / Comments), accordion sections — some
// collapsed with display:none. It loads a moment after a row is selected and does NOT refresh on
// its own: re-open the row to re-fetch it.
import { emit, h, scenario, sleep } from '../../app.js';
import { api } from '../../client.js';
import { openActionMenu } from './actions.js';

export function createDetailsPanel() {
  const subject = h('span', {}, 'Please select a row');
  const buttons = h('div.details-panel__buttons', { style: 'display:flex;gap:6px;padding:6px 12px' });
  const tabs = h('div.detail-tabs-area__tabs', { style: 'display:flex;gap:12px;padding:6px 12px;border-bottom:1px solid #e3e8ee' });
  const body = h('div.details-panel__body', { style: 'padding:6px 0' });
  // The entity name is drawn by CSS from data-entity, so the header's text stays the row key alone.
  const header = h('div.details-panel__header', {}, subject);
  const el = h('div.details-panel', {}, header, buttons, tabs, body);
  let current = null;
  let activeTab = 'Details';
  let loadId = 0;

  function drawTabs() {
    tabs.replaceChildren(...['Details', 'Alerts', 'Comments', 'Event Log'].map((name) => {
      const count = name === 'Alerts' && current?.alerts.length ? current.alerts.length : 0;
      const tab = h('span.detail-tabs-area__tabs--title', { class: `detail-tabs-area__tabs--title${activeTab === name ? ' selected' : ''}`, 'data-count': count || null, style: 'cursor:pointer' }, name);
      tab.addEventListener('click', () => { activeTab = name; drawTabs(); drawBody(); });
      return h('span', {}, tab, h('span.detail-tabs-area__tabs--title__truncated', { style: 'display:none' }, name.slice(0, 3)));
    }));
  }

  function drawBody() {
    if (!current) { body.replaceChildren(); return; }
    if (activeTab === 'Details') {
      body.replaceChildren(...current.sections.map((section) => {
        const rows = h('table', {}, section.fields.map((f) => h('tr', {}, h('th', {}, f.label), h('td', {}, f.value))));
        const collapse = h('div.panel-collapse', { style: section.open ? '' : 'display:none' }, rows);
        const toggle = h('button.accordion-toggle.btn', { 'aria-expanded': String(section.open), style: 'width:100%;text-align:left;border:0;background:#f7f9fb' }, section.title);
        toggle.addEventListener('click', () => {
          section.open = !section.open;
          toggle.setAttribute('aria-expanded', String(section.open));
          collapse.style.display = section.open ? '' : 'none';
        });
        return h('div.panel.card', { style: 'margin:4px 8px' }, toggle, collapse);
      }));
    } else if (activeTab === 'Alerts') {
      body.replaceChildren(current.alerts.length
        ? h('div.alert-area', {}, current.alerts.map((a) => h('div.alert-area__alert-card', { style: 'border:1px solid #e3e8ee;border-radius:6px;margin:6px 12px;padding:6px 10px' },
            h('div.alert-area__alert-card__alert-information--title', { style: 'font-weight:600' }, a.code),
            h('div.alert-area__alert-card__alert-information--description', {}, a.description),
            h('div.alert-area__alert-card__alert-information--severity--title', { 'data-severity': a.severity }, a.severity))))
        : h('div.noAlerts', { style: 'padding:12px' }, 'No alerts'));
    } else if (activeTab === 'Event Log') {
      body.replaceChildren(h('ol.event-log', {}, (current.events ?? []).map((e) => h('li.event-log__entry', {}, h('span.event-log__text', {}, e.text), h('span.event-log__meta', {}, `${e.at} · ${e.by}`)))));
    } else {
      body.replaceChildren(current.comments.length
        ? h('ul.comments', {}, current.comments.map((c) => h('li', {}, `${c.text} — ${c.by}`)))
        : h('div.noComments', { style: 'padding:12px' }, 'No comments'));
    }
  }

  /** Open the row: the header names it at once, the body arrives after `panelDelayMs`. */
  async function open(id, key) {
    const mine = ++loadId;
    subject.textContent = key;
    body.replaceChildren(h('div.details-panel__skeleton', { style: 'height:120px;background:repeating-linear-gradient(180deg,#eef1f4 0 18px,#fff 18px 24px);margin:8px 12px' }));
    header.removeAttribute('data-entity');
    const follow = h('button.btn.icon-btn.toggleFollow', { 'aria-label': 'Follow item', title: 'Follow item', 'aria-pressed': 'false' });
    follow.addEventListener('click', () => { const on = follow.getAttribute('aria-pressed') !== 'true'; follow.setAttribute('aria-pressed', String(on)); emit('follow', { key, on }); });
    buttons.replaceChildren(h('button.btn.btn-outline-secondary', { onClick: () => openActionMenu(id, key) }, 'Actions'), h('span.details-panel__spacer'), follow,
      h('button.btn.icon-btn.details-panel__hide', { 'aria-label': 'Hide details panel', title: 'Hide details panel', onClick: () => clear() }));
    emit('panelOpened', { key });
    await sleep(Number(scenario.panelDelayMs ?? 500));
    const { status, body: data } = await api(`/api/ops/orders/${id}`);
    if (mine !== loadId) return;
    current = status === 200 ? data : null;
    if (current?.entity) header.setAttribute('data-entity', current.entity);
    drawTabs();
    drawBody();
  }

  function clear() {
    loadId += 1;
    current = null;
    subject.textContent = 'Please select a row';
    header.removeAttribute('data-entity');
    buttons.replaceChildren();
    tabs.replaceChildren();
    body.replaceChildren();
  }

  return { el, open, clear };
}
