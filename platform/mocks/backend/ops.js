// "Ops": the full Mini Ops application used by the framework modules (C1, C3–C8).
// Orders (sales + purchase), shared widget filters and column layouts, role-scoped dashboards,
// row actions run as background jobs, message publishing ("seeding") with delayed enrichment,
// automatic sales ↔ purchase order linking, alerts, and an admin users table.
// Everything a hidden check needs is kept in `b.state.ops`.
import { ACCOUNTS, registerBackend } from '../backend.js';

/** Grid property (UI label) → attribute (feed / API key). */
export const PROPERTIES = {
  'Sales Order Number': 'sales_order_number',
  'Purchase Order Number': 'purchase_order_number',
  'Material Number': 'material_number',
  Plant: 'plant',
  'Active Stage': 'active_stage',
  Quantity: 'quantity',
  'Confirmed Quantity': 'confirmed_quantity',
  'Requested Date': 'requested_date',
  Customer: 'customer',
  'Is Prioritized': 'is_prioritized',
  'Prioritized Reason': 'prioritized_reason',
  'Linked Purchase Order': 'linked_purchase_order',
  'Linked Sales Order': 'linked_sales_order',
  'Goods Issued': 'goods_issued',
  // Extra attributes (synthetic, generated below) so the screens look like a real order cockpit.
  'Item Description': 'material_description',
  'Sales Org.': 'sales_org',
  'Distribution Channel': 'distribution_channel',
  'Order Type': 'order_type',
  'Created On': 'created_on',
  'Sold-To Party': 'sold_to',
  'Ship-To Party': 'ship_to',
  'Ship-To Country': 'ship_to_country',
  'Shipping Point': 'shipping_point',
  'Delivery No.': 'delivery_number',
  'Tracking No.': 'tracking_number',
  Incoterms: 'incoterms',
  'Transport Mode': 'transport_mode',
  'Planned Delivery': 'planned_delivery',
  'Net Value': 'net_value',
  Currency: 'currency',
  Unit: 'unit',
  Supplier: 'supplier',
  'Purchasing Org.': 'purchasing_org',
  'Inventory ID': 'inventory_id',
  'Storage Location': 'storage_location',
  'Unrestricted Stock': 'unrestricted_stock',
  'Safety Stock': 'safety_stock',
  'Stock Status': 'stock_status',
  'Last Movement': 'last_movement',
};
/** Key attribute per entity type. */
export const KEYS = { SO: 'sales_order_number', PO: 'purchase_order_number', INV: 'inventory_id' };
/** Properties whose rule value is chosen from a fixed list (checkbox multi-select). */
export const OPTIONS = {
  Plant: ['A301', 'A310', 'B200', 'C100'],
  'Active Stage': ['Pending Confirmation', 'Order Confirmed', 'In Production', 'In Transit', 'Delivered'],
  'Is Prioritized': ['Yes', 'No'],
  'Goods Issued': ['Yes', 'No'],
  'Transport Mode': ['Road', 'Air', 'Sea', 'Courier'],
  'Stock Status': ['OK', 'Below Safety Stock', 'Out of Stock'],
};

const ALERTS = {
  'PEND-CONF': { severity: 'Info', description: 'Pending confirmation' },
  'PEND-OVERDUE': { severity: 'Medium', description: 'Pending confirmation is overdue' },
  'NO-SUPPLY': { severity: 'High', description: 'No supply is linked to the sales order' },
  'DUE-SOON': { severity: 'Medium', description: 'Requested delivery date is less than one month away' },
  PRIORITIZED: { severity: 'Info', description: 'The order is prioritized' },
};

const ACTIONS = {
  mark_prioritized: {
    label: 'Mark as prioritized', roles: ['Super Role', 'Planner Role'], applies: (o) => o.type === 'SO' && o.is_prioritized === 'No',
    form: [
      { label: 'Reason', type: 'dropdown', required: true, options: ['Tender', 'Customer Escalation', 'Stock Shortage', 'Other'] },
      { label: 'Comment', type: 'text', required: false },
    ],
  },
  unmark_prioritized: { label: 'Remove prioritization', roles: ['Super Role', 'Planner Role'], applies: (o) => o.type === 'SO' && o.is_prioritized === 'Yes', form: [] },
  add_comment: {
    label: 'Add comment', roles: ['Super Role', 'Planner Role'], applies: () => true,
    form: [{ label: 'Comment', type: 'text', required: true }, { label: 'Visible to customer', type: 'checkbox', required: false }],
  },
  change_delivery_date: {
    label: 'Change requested date', roles: ['Super Role'], applies: (o) => o.type === 'SO' && o.active_stage !== 'Delivered',
    form: [{ label: 'New Requested Date', type: 'date', required: true }, { label: 'Reason', type: 'dropdown', required: true, options: ['Customer request', 'Supply delay'] }],
  },
  unlink_purchase_order: {
    label: 'Unlink purchase order', roles: ['Super Role'], applies: (o) => o.type === 'SO' && !!o.linked_purchase_order,
    form: [{ label: 'Reason', type: 'dropdown', required: true, options: ['Wrong link', 'Order cancelled', 'Other'] }, { label: 'Note', type: 'text', required: false }],
  },
};

const DASHBOARDS = [
  { id: 'dash-my', name: 'My Overview', roles: ['Super Role', 'Planner Role'], personal: true, widgets: [{ id: 'kpi-open', name: 'Open Orders', type: 'KpiWidget' }, { id: 'my-orders', name: 'SO', type: 'TableWidget', entity: 'SO' }] },
  { id: 'dash-so', name: 'Sales Orders', roles: ['Super Role', 'Planner Role', 'Read Only Role'], widgets: [{ id: 'kpi-prio', name: 'Prioritized', type: 'KpiWidget' }, { id: 'sales-order-items', name: 'Sales Order Items', type: 'TableWidget', entity: 'SO' }] },
  { id: 'dash-po', name: 'Purchase Orders', roles: ['Super Role', 'Planner Role'], widgets: [{ id: 'purchase-order-items', name: 'Purchase Order Items', type: 'TableWidget', entity: 'PO' }] },
  { id: 'dash-inv', name: 'Material Inventory', roles: ['Super Role', 'Planner Role'], widgets: [{ id: 'kpi-stock', name: 'Below Safety Stock', type: 'KpiWidget' }, { id: 'kpi-out', name: 'Out of Stock', type: 'KpiWidget' }, { id: 'material-inventory', name: 'Material Inventory at Location', type: 'TableWidget', entity: 'INV' }] },
];

// ---------- synthetic data (pseudonymous by construction: nothing here comes from a real system) ----------
const DESCRIPTIONS = ['Valve Assembly V2', 'Sensor Module S8', 'Filter Cartridge 50', 'Pump Housing PH', 'Cable Harness 3m', 'Control Board CB4', 'Seal Kit M', 'Display Unit 7in', 'Power Supply 24V'];
const PARTIES = ['Aster Clinic', 'Birch Labs', 'Cedar Health', 'Dune Medical', 'Ember Care', 'Fjord Diagnostics', 'Grove Hospital'];
const COUNTRIES = ['DE', 'FR', 'IT', 'ES', 'NL', 'PL', 'SE'];
const SUPPLIERS = ['Supplier North', 'Supplier East', 'Supplier South', 'Supplier West'];
const pick = (list, i) => list[((i % list.length) + list.length) % list.length];
const describe = (material) => pick(DESCRIPTIONS, Number(String(material).slice(-2)) || 0);
/** Fill the cockpit attributes of an order, deterministically from its index. */
function decorate(o, i) {
  const sold = pick(PARTIES, i * 3);
  const extra = {
    material_description: describe(o.material_number), unit: 'EA', created_on: isoDays(-(o.created_days_ago ?? 2 + (i % 9))),
    currency: 'EUR', net_value: ((o.quantity ?? 100) * (12.5 + (i % 7) * 3.25)).toFixed(2),
  };
  if (o.type === 'SO') Object.assign(extra, {
    sales_org: pick(['SO10', 'SO20', 'SO30'], i), distribution_channel: pick(['10', '20'], i), order_type: pick(['Standard', 'Rush', 'Consignment'], i * 5),
    sold_to: sold, ship_to: i % 4 === 1 ? pick(PARTIES, i * 3 + 1) : sold, ship_to_country: pick(COUNTRIES, i),
    shipping_point: `SP${pick(['01', '02', '03'], i)}`, incoterms: pick(['DAP', 'EXW', 'FCA', 'DDP'], i), transport_mode: pick(OPTIONS['Transport Mode'], i * 7),
    delivery_number: ['In Transit', 'Delivered'].includes(o.active_stage) ? `DL-${80000 + i * 11}` : '',
    tracking_number: ['In Transit', 'Delivered'].includes(o.active_stage) ? `TRK${String(5000000 + i * 7919).slice(0, 7)}` : '',
    planned_delivery: o.requested_date ?? isoDays(30),
  });
  if (o.type === 'PO') Object.assign(extra, { supplier: pick(SUPPLIERS, i), purchasing_org: pick(['PU10', 'PU20'], i), incoterms: pick(['FCA', 'DAP'], i), transport_mode: pick(OPTIONS['Transport Mode'], i), planned_delivery: isoDays(14 + i * 5) });
  for (const [k, v] of Object.entries(extra)) if (!(k in o)) o[k] = v;
  o.events = o.events ?? [{ at: o.created_on, text: 'Created', by: 'system' }];
  return o;
}

const today = () => new Date();
const isoDays = (days) => { const d = today(); d.setDate(d.getDate() + days); return d.toISOString().slice(0, 10); };

registerBackend((b) => {
  const scenario = b.scenario;
  const ops = (b.state.ops = { orders: new Map(), widgets: {}, jobs: {}, publishes: [], comments: [], actionsRun: [] });

  // ---------- data ----------
  const STAGES = OPTIONS['Active Stage'];
  const CUSTOMERS = ['Northwind', 'Contoso', 'Fabrikam', 'Tailspin', 'Litware'];
  let seq = 0;
  const add = (o) => { decorate(o, seq++); ops.orders.set(o.id, o); return o; };
  for (let i = 0; i < Number(scenario.opsOrders ?? 24); i += 1) {
    const stage = STAGES[i % STAGES.length];
    add({
      id: `so-${10001 + i}`, type: 'SO', sales_order_number: `SO-${10001 + i}`,
      material_number: i % 6 === 5 ? `1030${String(10 + i)}` : `1020${String(((i * 37) % 90) + 10)}`,
      plant: OPTIONS.Plant[i % 4], active_stage: stage, quantity: 100 + ((i * 53) % 900),
      confirmed_quantity: stage === 'Pending Confirmation' ? 0 : 100 + ((i * 53) % 900),
      requested_date: isoDays(10 + i * 3), created_days_ago: 5 + (i % 4) * 9, customer: CUSTOMERS[i % CUSTOMERS.length],
      is_prioritized: i % 7 === 3 ? 'Yes' : 'No', prioritized_reason: i % 7 === 3 ? 'Tender' : '',
      linked_purchase_order: i % 3 === 0 && stage !== 'Pending Confirmation' ? `PO-${20001 + (i % 8)}` : '',
      manual_unlink: false, alerts: [],
    });
  }
  for (let i = 0; i < Number(scenario.opsPurchaseOrders ?? 8); i += 1) {
    add({
      id: `po-${20001 + i}`, type: 'PO', purchase_order_number: `PO-${20001 + i}`, material_number: `1020${String(((i * 41) % 90) + 10)}`,
      plant: OPTIONS.Plant[(i + 1) % 4], quantity: 200 + i * 50, active_stage: i % 2 ? 'Order Confirmed' : 'In Production',
      goods_issued: 'No', linked_sales_order: '', alerts: [],
    });
  }

  for (let i = 0; i < Number(scenario.opsInventory ?? 18); i += 1) {
    const safety = 50 + (i % 5) * 25;
    const stock = i % 6 === 4 ? 0 : i % 4 === 2 ? Math.floor(safety / 2) : safety + 40 + ((i * 61) % 400);
    add({
      id: `inv-${30001 + i}`, type: 'INV', inventory_id: `INV-${30001 + i}`, material_number: `1020${String(((i * 29) % 90) + 10)}`,
      plant: OPTIONS.Plant[i % 4], storage_location: pick(['SL01', 'SL02', 'WH-A', 'WH-B'], i), unrestricted_stock: stock, safety_stock: safety, unit: 'EA',
      stock_status: stock === 0 ? 'Out of Stock' : stock < safety ? 'Below Safety Stock' : 'OK', last_movement: isoDays(-(1 + (i % 12))), quantity: stock, alerts: [],
    });
  }

  // Widget state is shared and outlives a run's tests: the curated filter belongs to "another team".
  const defaults = {
    'sales-order-items': { filter: [{ property: 'Material Number', operator: 'Contains', value: '1020' }], columns: ['Sales Order Number', 'Material Number', 'Plant', 'Active Stage', 'Quantity'] },
    'my-orders': { filter: [], columns: ['Sales Order Number', 'Active Stage', 'Quantity'] },
    'purchase-order-items': { filter: [], columns: ['Purchase Order Number', 'Material Number', 'Plant', 'Active Stage', 'Quantity'] },
    'material-inventory': { filter: [], columns: ['Inventory ID', 'Material Number', 'Plant', 'Unrestricted Stock', 'Stock Status'] },
  };
  for (const [id, w] of Object.entries(defaults)) {
    ops.widgets[id] = {
      filter: scenario.widgetFilters?.[id] ?? w.filter,
      columns: scenario.widgetColumns?.[id] ?? w.columns,
      original: { filter: scenario.widgetFilters?.[id] ?? w.filter, columns: scenario.widgetColumns?.[id] ?? w.columns },
    };
  }

  // ---------- enrichment: stages, links, alerts ----------
  const daysUntil = (iso) => Math.round((new Date(iso) - today()) / 86_400_000);
  function enrich() {
    const sos = [...ops.orders.values()].filter((o) => o.type === 'SO' && !o.pending);
    const pos = [...ops.orders.values()].filter((o) => o.type === 'PO' && !o.pending);
    // Link: same material and quantity, both free, not manually unlinked.
    for (const so of sos) {
      if (so.linked_purchase_order || so.manual_unlink) continue;
      const po = pos.find((p) => !p.linked_sales_order && p.material_number === so.material_number && p.quantity === so.quantity && p.link_eligible_at && p.link_eligible_at <= Date.now());
      if (po) { so.linked_purchase_order = po.purchase_order_number; po.linked_sales_order = so.sales_order_number; changed(po); }
    }
    for (const so of sos) {
      const po = pos.find((p) => p.purchase_order_number === so.linked_purchase_order);
      if (so.confirmed_quantity === 0) so.active_stage = 'Pending Confirmation';
      else if (po && po.goods_issued === 'Yes' && so.active_stage !== 'Delivered') so.active_stage = 'In Transit';
      else if (so.active_stage === 'Pending Confirmation') so.active_stage = 'Order Confirmed';
      const alerts = [];
      if (so.active_stage === 'Pending Confirmation') {
        alerts.push('PEND-CONF');
        if (so.created_days_ago >= 11) alerts.push('PEND-OVERDUE');
      }
      if (!so.linked_purchase_order && so.active_stage !== 'Delivered') alerts.push('NO-SUPPLY');
      if (so.active_stage !== 'Delivered' && daysUntil(so.requested_date) < 30) alerts.push('DUE-SOON');
      if (so.is_prioritized === 'Yes') alerts.push('PRIORITIZED');
      const next = alerts.map((code) => ({ code, ...ALERTS[code] }));
      if (JSON.stringify(next) !== JSON.stringify(so.alerts)) { so.alerts = next; }
      changed(so);
    }
  }
  b.every(Number(scenario.passMs ?? 2000), enrich);

  // ---------- feed ----------
  const rowOf = (o) => {
    const row = { id: o.id };
    for (const attr of Object.values(PROPERTIES)) if (attr in o) row[attr] = o[attr];
    return row;
  };
  function passes(o, rules) {
    return rules.every((rule) => {
      const attr = PROPERTIES[rule.property];
      const value = String(o[attr] ?? '');
      const values = Array.isArray(rule.value) ? rule.value : [rule.value ?? ''];
      switch (rule.operator ?? 'Contains') {
        case 'Contains': return values.some((v) => value.toLowerCase().includes(String(v).toLowerCase()));
        case 'Is': return values.includes(value);
        case 'Is not': return !values.includes(value);
        case 'Is empty': return value === '';
        case 'Is not empty': return value !== '';
        default: return true;
      }
    });
  }
  const widgetEntity = (id) => DASHBOARDS.flatMap((d) => d.widgets).find((w) => w.id === id)?.entity;
  const widgetRows = (id) => {
    const entity = widgetEntity(id);
    return [...ops.orders.values()].filter((o) => o.type === entity && !o.pending && passes(o, ops.widgets[id]?.filter ?? []))
      .sort((a, c) => a.id.localeCompare(c.id)).map(rowOf);
  };
  for (const id of Object.keys(ops.widgets)) b.feedSource(`widget/${id}`, () => widgetRows(id));
  const lastPushed = new Map();
  function changed(o) {
    const row = rowOf(o);
    const key = JSON.stringify(row);
    if (lastPushed.get(o.id) === key) return;
    lastPushed.set(o.id, key);
    for (const id of Object.keys(ops.widgets)) {
      if (widgetEntity(id) === o.type && !o.pending && passes(o, ops.widgets[id].filter)) b.publishRow(`widget/${id}`, row);
    }
  }

  // ---------- auth helpers ----------
  const who = (headers) => b.sessionOf(headers);
  const need = (headers) => who(headers) ?? null;
  const denied = { status: 401, body: { error: 'missing or expired bearer token' } };

  // ---------- dashboards & widgets ----------
  const stockCount = (status) => () => [...ops.orders.values()].filter((o) => o.type === 'INV' && o.stock_status === status).length;
  const KPI_COUNTS = { 'kpi-stock': stockCount('Below Safety Stock'), 'kpi-out': stockCount('Out of Stock') };
  b.route('GET', '/api/ops/dashboards', ({ headers }) => {
    const s = need(headers); if (!s) return denied;
    return { status: 200, body: { value: DASHBOARDS.filter((d) => d.roles.includes(s.role)).map(({ roles, ...d }) => ({ ...d, widgets: d.widgets.map((w) => (KPI_COUNTS[w.id] ? { ...w, value: KPI_COUNTS[w.id]() } : w)) })), default: s.role === 'Read Only Role' ? 'dash-so' : 'dash-my' } };
  });
  b.route('GET', '/api/ops/widgets/:id', ({ headers, params }) => {
    if (!need(headers)) return denied;
    const w = ops.widgets[params.id]; if (!w) return { status: 404, body: { error: 'no such widget' } };
    return { status: 200, body: { id: params.id, entity: widgetEntity(params.id), key: KEYS[widgetEntity(params.id)], filter: w.filter, columns: w.columns, properties: Object.keys(PROPERTIES), options: OPTIONS, attributes: PROPERTIES } };
  });
  b.route('PUT', '/api/ops/widgets/:id/filter', ({ headers, params, body }) => {
    if (!need(headers)) return denied;
    if (!ops.widgets[params.id]) return { status: 404, body: { error: 'no such widget' } };
    ops.widgets[params.id].filter = Array.isArray(body?.rules) ? body.rules : [];
    return { status: 200, body: { ok: true } };
  });
  b.route('PUT', '/api/ops/widgets/:id/columns', ({ headers, params, body }) => {
    if (!need(headers)) return denied;
    if (!ops.widgets[params.id]) return { status: 404, body: { error: 'no such widget' } };
    ops.widgets[params.id].columns = Array.isArray(body?.columns) ? body.columns : ops.widgets[params.id].columns;
    return { status: 200, body: { ok: true } };
  });

  // ---------- orders ----------
  const SECTIONS = (o) => o.type === 'SO'
    ? [
        { title: 'General Information', open: true, fields: [['Sales Order Number', 'sales_order_number'], ['Customer', 'customer'], ['Active Stage', 'active_stage'], ['Requested Date', 'requested_date']] },
        { title: 'Quantities', open: true, fields: [['Quantity', 'quantity'], ['Confirmed Quantity', 'confirmed_quantity'], ['Material Number', 'material_number'], ['Plant', 'plant']] },
        { title: 'Supply', open: false, fields: [['Linked Purchase Order', 'linked_purchase_order']] },
        { title: 'Prioritization', open: false, fields: [['Is Prioritized', 'is_prioritized'], ['Prioritized Reason', 'prioritized_reason']] },
        { title: 'Order Administration', open: false, fields: [['Order Type', 'order_type'], ['Sales Org.', 'sales_org'], ['Distribution Channel', 'distribution_channel'], ['Created On', 'created_on']] },
        { title: 'Partners', open: false, fields: [['Sold-To Party', 'sold_to'], ['Ship-To Party', 'ship_to'], ['Ship-To Country', 'ship_to_country']] },
        { title: 'Logistics', open: false, fields: [['Shipping Point', 'shipping_point'], ['Incoterms', 'incoterms'], ['Transport Mode', 'transport_mode'], ['Planned Delivery', 'planned_delivery'], ['Delivery No.', 'delivery_number'], ['Tracking No.', 'tracking_number']] },
        { title: 'Pricing', open: false, fields: [['Net Value', 'net_value'], ['Currency', 'currency'], ['Item Description', 'material_description'], ['Unit', 'unit']] },
      ]
    : o.type === 'INV' ? [
        { title: 'General Information', open: true, fields: [['Inventory ID', 'inventory_id'], ['Material Number', 'material_number'], ['Item Description', 'material_description'], ['Plant', 'plant'], ['Storage Location', 'storage_location']] },
        { title: 'Stock', open: true, fields: [['Unrestricted Stock', 'unrestricted_stock'], ['Safety Stock', 'safety_stock'], ['Unit', 'unit'], ['Stock Status', 'stock_status'], ['Last Movement', 'last_movement']] },
      ]
    : [
        { title: 'General Information', open: true, fields: [['Purchase Order Number', 'purchase_order_number'], ['Active Stage', 'active_stage'], ['Goods Issued', 'goods_issued']] },
        { title: 'Quantities', open: true, fields: [['Quantity', 'quantity'], ['Material Number', 'material_number'], ['Plant', 'plant']] },
        { title: 'Demand', open: false, fields: [['Linked Sales Order', 'linked_sales_order']] },
        { title: 'Order Administration', open: false, fields: [['Supplier', 'supplier'], ['Purchasing Org.', 'purchasing_org'], ['Created On', 'created_on']] },
        { title: 'Logistics', open: false, fields: [['Incoterms', 'incoterms'], ['Transport Mode', 'transport_mode'], ['Planned Delivery', 'planned_delivery']] },
      ];
  b.route('GET', '/api/ops/orders/:id', ({ headers, params }) => {
    if (!need(headers)) return denied;
    const o = ops.orders.get(params.id);
    if (!o || o.pending) return { status: 404, body: { error: 'no such order' } };
    return {
      status: 200,
      body: {
        id: o.id, key: o[KEYS[o.type]], type: o.type, entity: { SO: 'Sales Order Item', PO: 'Purchase Order Item', INV: 'Material Inventory' }[o.type],
        events: [...(o.events ?? []), ...ops.actionsRun.filter((r) => r.order === o[KEYS[o.type]]).map((r) => ({ at: 'today', text: ACTIONS[r.action]?.label ?? r.action, by: r.by }))],
        sections: SECTIONS(o).map((s) => ({ title: s.title, open: s.open, fields: s.fields.map(([label, attr]) => ({ label, value: o[attr] === undefined ? '' : String(o[attr]) })) })),
        alerts: o.alerts,
        comments: ops.comments.filter((c) => c.order === o.id),
      },
    };
  });

  // ---------- actions ----------
  b.route('GET', '/api/ops/orders/:id/actions', ({ headers, params }) => {
    const s = need(headers); if (!s) return denied;
    const o = ops.orders.get(params.id); if (!o) return { status: 404, body: { error: 'no such order' } };
    return { status: 200, body: { value: Object.entries(ACTIONS).filter(([, a]) => a.applies(o)).map(([id, a]) => ({ id, label: a.label, allowed: a.roles.includes(s.role) })) } };
  });
  b.route('GET', '/api/ops/actions/:action/form', ({ headers, params }) => {
    if (!need(headers)) return denied;
    const a = ACTIONS[params.action]; if (!a) return { status: 404, body: { error: 'no such action' } };
    return { status: 200, body: { label: a.label, fields: a.form } };
  });
  function rejection(action, o, fields) {
    if (action === 'mark_prioritized') {
      const number = Number(String(o.sales_order_number).replace(/\D/g, ''));
      if (fields.Reason === 'Tender' && number % 2 === 0) return `Reason "Tender" is not applicable: ${o.sales_order_number} is not linked to a tender`;
      if (fields.Reason === 'Stock Shortage' && o.active_stage !== 'Pending Confirmation') return `Reason "Stock Shortage" only applies to orders pending confirmation`;
    }
    if (action === 'change_delivery_date' && fields['New Requested Date'] && fields['New Requested Date'] < isoDays(0)) return 'The new requested date cannot be in the past';
    return null;
  }
  b.route('POST', '/api/ops/actions/:action/validate', ({ headers, params, body }) => {
    const s = need(headers); if (!s) return denied;
    const a = ACTIONS[params.action]; const o = ops.orders.get(body?.orderId);
    if (!a || !o) return { status: 404, body: { error: 'unknown action or order' } };
    if (!a.roles.includes(s.role)) return { status: 403, body: { error: `role ${s.role} may not run ${a.label}` } };
    const missing = a.form.filter((f) => f.required && !body.fields?.[f.label]).map((f) => f.label);
    if (missing.length) return { status: 422, body: { error: `Required: ${missing.join(', ')}` } };
    const reason = rejection(params.action, o, body.fields ?? {});
    return reason ? { status: 422, body: { error: reason } } : { status: 200, body: { ok: true } };
  });
  b.route('POST', '/api/ops/actions/:action/run', ({ headers, params, body }) => {
    const s = need(headers); if (!s) return denied;
    const a = ACTIONS[params.action]; const o = ops.orders.get(body?.orderId);
    if (!a || !o || !a.roles.includes(s.role) || rejection(params.action, o, body.fields ?? {})) return { status: 422, body: { error: 'action refused' } };
    const jobId = `job-${Object.keys(ops.jobs).length + 1}`;
    ops.jobs[jobId] = { status: 'running', action: params.action, order: o.id };
    b.later(Number(scenario.actionDelayMs ?? 1500), () => {
      const f = body.fields ?? {};
      if (params.action === 'mark_prioritized') { o.is_prioritized = 'Yes'; o.prioritized_reason = f.Reason; }
      if (params.action === 'unmark_prioritized') { o.is_prioritized = 'No'; o.prioritized_reason = ''; }
      if (params.action === 'add_comment') ops.comments.push({ order: o.id, text: f.Comment, visible: !!f['Visible to customer'], by: s.user });
      if (params.action === 'change_delivery_date') o.requested_date = f['New Requested Date'];
      if (params.action === 'unlink_purchase_order') {
        const po = [...ops.orders.values()].find((p) => p.purchase_order_number === o.linked_purchase_order);
        if (po) { po.linked_sales_order = ''; changed(po); }
        o.linked_purchase_order = ''; o.manual_unlink = true;
      }
      ops.actionsRun.push({ action: params.action, order: o[KEYS[o.type]], fields: f, by: s.role });
      ops.jobs[jobId].status = 'done';
      ops.jobs[jobId].message = `${a.label} has been applied to ${o[KEYS[o.type]]}`;
      enrich();
    });
    return { status: 202, body: { jobId } };
  });
  b.route('GET', '/api/ops/jobs/:id', ({ headers, params }) => {
    if (!need(headers)) return denied;
    const job = ops.jobs[params.id]; if (!job) return { status: 404, body: { error: 'no such job' } };
    return { status: 200, body: job };
  });

  // ---------- publishing ("seeding") ----------
  // Messages are accepted at once; the orders only become visible after `enrichDelayMs`, the way a
  // real message pipeline + enrichment does. `publishSilentlyFails` reproduces "green but nothing produced".
  b.route('POST', '/api/ops/publish', ({ body }) => {
    const runId = `pub-${ops.publishes.length + 1}`;
    const produced = !scenario.publishSilentlyFails;
    const messages = Array.isArray(body?.messages) ? body.messages : [];
    ops.publishes.push({ runId, topic: body?.topic, count: messages.length, produced });
    if (!produced) return { status: 200, body: { runId, status: 'succeeded' } };
    for (const m of messages) {
      if (body.topic === 'sales-orders') {
        const id = `so-${m.salesOrderNumber}`;
        add({
          id, type: 'SO', pending: true, sales_order_number: m.salesOrderNumber, material_number: m.material ?? '102011', plant: m.plant ?? 'A301',
          active_stage: 'Pending Confirmation', quantity: Number(m.quantity ?? 100), confirmed_quantity: Number(m.confirmedQuantity ?? m.quantity ?? 100),
          requested_date: m.requestedDate ?? isoDays(60), created_days_ago: Number(m.createdDaysAgo ?? 1), customer: m.customer ?? 'Northwind',
          is_prioritized: 'No', prioritized_reason: '', linked_purchase_order: '', manual_unlink: false, alerts: [],
        });
      }
      if (body.topic === 'purchase-orders') {
        add({
          id: `po-${m.purchaseOrderNumber}`, type: 'PO', pending: true, purchase_order_number: m.purchaseOrderNumber, material_number: m.material ?? '102011',
          plant: m.plant ?? 'A301', quantity: Number(m.quantity ?? 100), active_stage: 'Order Confirmed', goods_issued: 'No', linked_sales_order: '', alerts: [],
        });
      }
      if (body.topic === 'goods-issues') {
        const po = [...ops.orders.values()].find((p) => p.purchase_order_number === m.purchaseOrderNumber);
        if (po) b.later(Number(scenario.enrichDelayMs ?? 6000), () => { po.goods_issued = 'Yes'; po.active_stage = 'Delivered'; changed(po); enrich(); });
      }
    }
    b.later(Number(scenario.enrichDelayMs ?? 6000), () => {
      for (const m of messages) {
        const o = ops.orders.get(body.topic === 'sales-orders' ? `so-${m.salesOrderNumber}` : `po-${m.purchaseOrderNumber}`);
        if (o?.pending) { o.pending = false; if (o.type === 'PO') o.link_eligible_at = Date.now() + Number(scenario.linkDelayMs ?? 4000); }
      }
      enrich();
    });
    return { status: 200, body: { runId, status: 'succeeded' } };
  });
  b.route('GET', '/api/ops/publish/:runId/log', ({ params }) => {
    const p = ops.publishes.find((x) => x.runId === params.runId);
    if (!p) return { status: 404, body: { error: 'no such run' } };
    return { status: 200, body: { runId: p.runId, lines: p.produced ? [`producer: ${p.count} message(s) written to ${p.topic}`] : [`producer: error: broker not reachable — 0 message(s) written to ${p.topic}`, 'step finished with exit code 0'] } };
  });

  // ---------- admin users (small canvas table, no pagination) ----------
  b.route('GET', '/api/ops/users', ({ headers }) => {
    if (!need(headers)) return denied;
    return { status: 200, body: { value: Object.entries(ACCOUNTS).map(([user, a]) => ({ user, roles: a.roles })).concat(Array.from({ length: Number(scenario.extraUsers ?? 3) }, (_, i) => ({ user: `user${i + 1}`, roles: ['Read Only Role'] }))) } };
  });

  // ---------- master data (canvas table loaded over HTTP) ----------
  const STAGES_MD = Array.from({ length: 14 }, (_, i) => ({ stage_name: `${['Picking', 'Packing', 'Customs', 'Quality', 'Transit'][i % 5]} ${Math.floor(i / 5) + 1}`, plant: OPTIONS.Plant[i % 4], waiting_days: 1 + (i % 6) }));
  b.route('GET', '/api/ops/masterdata/waiting-stage', ({ headers, query }) => {
    if (!need(headers)) return denied;
    const contains = query.get?.('contains')?.toLowerCase() ?? '';
    return { status: 200, body: { value: STAGES_MD.filter((r) => r.stage_name.toLowerCase().includes(contains)) } };
  });

  enrich();
});
