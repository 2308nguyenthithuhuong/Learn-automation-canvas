import { emit, h, scenario, shell, sleep } from '../app.js';

const TABS = ['Details', 'Alerts', 'Comments', 'Changelog', 'Timeline', 'Linked Orders', 'Attachments'];

/** Every alert the panel knows. `scenario.alerts` picks which ones the order carries. */
const ALERTS = {
  LATE01: { description: 'Order is late against the requested date', severity: 'High' },
  QTY02: { description: 'Confirmed quantity differs from the requested quantity', severity: 'Medium' },
  CNF05: { description: 'Order not confirmed within 3 working days', severity: 'Low' },
  BLK07: { description: 'Delivery block is set on the order', severity: 'High' },
};

/** The order's fields, grouped in sections. `collapsed` sections render their rows with display:none. */
const SECTIONS = [
  {
    name: 'General',
    rows: [
      ['Sales Order Number', '{order}'],
      ['Item', '10'],
      ['Material Number', '102047'],
      ['Material Description', 'Reagent kit, 100 tests'],
      ['Plant', 'A310'],
      ['Quantity', '250'],
      ['Active Stage', 'In Production'],
    ],
  },
  {
    name: 'Dates',
    rows: [
      ['Requested Date', '2026-12-04'],
      ['Confirmed Date', '2026-12-06'],
      ['Goods Issue Date', '—'],
    ],
  },
  {
    name: 'Logistics',
    collapsed: true,
    rows: [
      ['Shipping Point', 'SP-07'],
      ['Incoterms', 'FCA'],
      ['Route', 'R-DE-VN'],
      ['Carrier', 'Carrier B'],
    ],
  },
];

const STYLE = `
.order-details { background:#fff; border:1px solid #d5dde6; border-radius:6px; max-width:760px; }
.details-panel__title { font-size:15px; margin:0; padding:8px 12px; color:#33475b; font-weight:500; }
.detail-tabs-area__tabs { display:flex; gap:2px; border-bottom:1px solid #e3e8ee; padding:0 8px; }
.detail-tabs-area__tab { padding:8px 10px; cursor:pointer; font-size:13px; color:#61758a; }
.detail-tabs-area__tabs--title.selected { color:#0b5cad; font-weight:600; border-bottom:2px solid #0b5cad; padding-bottom:6px; }
.detail-tabs-area__tabs--title__truncated { display:none; }
.detail-tabs-area__content { padding:8px 0; }
.details-section__toggle { display:block; width:100%; text-align:left; border:0; background:#f4f6f9; padding:6px 12px; font-weight:600; cursor:pointer; }
.details-section table { width:100%; border-collapse:collapse; }
.details-section th, .details-section td { text-align:left; padding:5px 12px; border-bottom:1px solid #f0f3f6; font-size:13px; }
.details-section th { color:#61758a; font-weight:500; width:45%; }
.details-review { display:flex; gap:12px; align-items:center; padding:10px 12px; flex-wrap:wrap; }
.details-review input[type=text] { padding:4px 6px; border:1px solid #b7c2cf; border-radius:4px; }
.alert-card { border:1px solid #e3e8ee; border-left:4px solid #b7c2cf; border-radius:4px; margin:8px 12px; padding:8px 10px; display:flex; gap:12px; font-size:13px; }
.alert-card--high { border-left-color:#c62828; } .alert-card--medium { border-left-color:#ef8f00; } .alert-card--low { border-left-color:#5c8fd6; }
.alert-card__code { font-weight:600; min-width:60px; } .alert-card__severity { margin-left:auto; color:#61758a; }
.noAlerts, .tab-placeholder, .details-loading { padding:24px; color:#61758a; text-align:center; }
`;

/** Read `alerts` from the scenario: an array, a comma-separated string, or '' for none. */
function alertCodes() {
  const raw = scenario.alerts ?? 'LATE01,QTY02';
  const list = Array.isArray(raw) ? raw : String(raw).split(',');
  return list.map((code) => String(code).trim()).filter((code) => ALERTS[code]);
}

/**
 * Order details — a static panel rendered as real DOM: header with the order key, `th`/`td` rows
 * grouped in sections (Logistics is collapsed with display:none, so getByRole cannot see its rows),
 * tabs as `span.detail-tabs-area__tabs--title` (the open one has class `selected`, and every tab
 * carries a hidden, truncated duplicate caption), an Alerts tab with alert cards, a review form
 * whose Submit is enabled only once "Reviewed" is ticked.
 *
 * Scenario knobs: order ('SO-10042'), alerts ('LATE01,QTY02'; '' = none), panelLoadMs (0: a
 * "Loading order…" placeholder first), alertsLoadMs (0: the Alerts tab shows "Loading alerts…"
 * this long after it is first opened), fields ({ "Plant": "A301" } overrides displayed values),
 * resolveMs (1500: after Submit, CNF05 is resolved and disappears this much later).
 */
export async function renderDetails() {
  document.title = 'Mini Ops — Order details';
  const main = shell('/details');
  if (!document.getElementById('details-style')) document.head.append(h('style#details-style', {}, STYLE));

  const order = String(scenario.order ?? 'SO-10042');
  const overrides = scenario.fields && typeof scenario.fields === 'object' ? scenario.fields : {};
  let alerts = alertCodes();
  let alertsLoaded = false;
  let selectedTab = 'Details';

  const root = h('div.order-details', {}, h('div.details-loading', {}, 'Loading order…'));
  main.append(h('h1', {}, 'Order details'), root);
  await sleep(Number(scenario.panelLoadMs ?? 0));

  // ---- Details tab content ----
  const sections = SECTIONS.map((section) => {
    const table = h('table', { style: section.collapsed ? 'display:none' : null },
      h('tbody', {}, section.rows.map(([label, value]) => {
        const shown = overrides[label] ?? value.replace('{order}', order);
        return h('tr', {}, h('th', {}, label), h('td', {}, shown));
      })));
    const toggle = h('button.details-section__toggle', {
      type: 'button',
      'aria-expanded': section.collapsed ? 'false' : 'true',
      onClick: () => {
        const open = table.style.display === 'none';
        table.style.display = open ? '' : 'none';
        toggle.setAttribute('aria-expanded', String(open));
        toggle.textContent = `${open ? '▾' : '▸'} ${section.name}`;
        emit('sectionToggled', { section: section.name, open });
      },
    }, `${section.collapsed ? '▸' : '▾'} ${section.name}`);
    return h('div.details-section', { 'data-section': section.name.toLowerCase() }, toggle, table);
  });

  const reviewed = h('input#details-reviewed', { type: 'checkbox' });
  const reference = h('input#customer-reference', { type: 'text', value: 'PO-7781' });
  const submit = h('button.btn.btn-primary', { type: 'button', disabled: true }, 'Submit');
  const submitted = h('span.details-review__result');
  reviewed.addEventListener('change', () => { submit.disabled = !reviewed.checked; });
  submit.addEventListener('click', () => {
    if (submit.disabled) return;
    submit.disabled = true;
    submitted.textContent = 'Submitted';
    emit('detailsSubmitted', { order, reference: reference.value, reviewed: reviewed.checked });
    // The backend recalculates the order: confirming it resolves the "not confirmed" alert.
    setTimeout(() => {
      if (!alerts.includes('CNF05')) return;
      alerts = alerts.filter((code) => code !== 'CNF05');
      emit('alertResolved', { code: 'CNF05' });
      if (selectedTab === 'Alerts' && alertsLoaded) drawAlerts();
    }, Number(scenario.resolveMs ?? 1500));
  });

  const detailsContent = h('div.details-tab', {},
    sections,
    h('div.details-review', {},
      h('label', {}, reviewed, ' Reviewed'),
      h('label', { for: 'customer-reference' }, 'Customer reference'), reference,
      submit, submitted));

  // ---- Alerts tab content ----
  const alertsContent = h('div.alerts-tab', {}, h('div.details-loading', {}, 'Loading alerts…'));
  function drawAlerts() {
    alertsContent.replaceChildren(...(alerts.length
      ? alerts.map((code) => {
        const { description, severity } = ALERTS[code];
        return h(`div.alert-card.alert-card--${severity.toLowerCase()}`, { 'data-code': code },
          h('span.alert-card__code', {}, code),
          h('span.alert-card__description', {}, description),
          h('span.alert-card__severity', {}, severity));
      })
      : [h('div.noAlerts', {}, 'No alerts')]));
  }

  const content = h('div.detail-tabs-area__content');
  const titles = new Map();
  const tabBar = h('div.detail-tabs-area__tabs', {}, TABS.map((name) => {
    const title = h('span.detail-tabs-area__tabs--title', {}, name);
    titles.set(name, title);
    const short = name.length > 8 ? `${name.slice(0, 6)}…` : name;
    return h('div.detail-tabs-area__tab', { onClick: () => openTab(name) },
      title, h('span.detail-tabs-area__tabs--title__truncated', {}, short));
  }));

  function openTab(name) {
    selectedTab = name;
    for (const [tab, title] of titles) title.classList.toggle('selected', tab === name);
    emit('tabOpened', { tab: name });
    if (name === 'Details') content.replaceChildren(detailsContent);
    else if (name === 'Alerts') {
      content.replaceChildren(alertsContent);
      if (!alertsLoaded) {
        setTimeout(() => { alertsLoaded = true; if (selectedTab === 'Alerts') drawAlerts(); }, Number(scenario.alertsLoadMs ?? 0));
      } else drawAlerts();
    } else content.replaceChildren(h('div.tab-placeholder', {}, `Nothing to show in ${name}`));
  }

  root.replaceChildren(
    h('div.details-panel__header', {}, h('span', {}, order)),
    h('h2.details-panel__title', {}, `Sales Order ${order} · Item 10`),
    h('div.detail-tabs-area', {}, tabBar, content),
  );
  openTab('Details');
}
