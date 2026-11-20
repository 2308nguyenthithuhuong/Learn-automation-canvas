import { emit, h, shell } from '../app.js';

const PROPERTIES = [
  { name: 'Material Number', type: 'text' },
  { name: 'Material Group', type: 'text' },
  { name: 'Sales Order Number', type: 'text' },
  { name: 'Plant', type: 'multi', options: ['A301', 'A310', 'B200', 'C100'] },
  { name: 'Active Stage', type: 'multi', search: true, options: ['Pending Confirmation', 'Order Confirmed', 'In Production', 'In Transit', 'Delivered'] },
  { name: 'Is Prioritized', type: 'single', options: ['Yes', 'No'] },
];
const OPERATORS = {
  text: ['Contains', 'Is', 'Is not', 'Is empty', 'Is not empty'],
  multi: ['Is', 'Is not', 'Is empty', 'Is not empty'],
  single: ['Is'],
};
const NO_VALUE = ['Is empty', 'Is not empty'];

/** The rules saved on the widget (kept for the page's lifetime). */
let saved = [];

/**
 * A widget with an "Advanced Filter" rule builder. The traps, all taken from real enterprise UIs:
 *  - the property typeahead opens its options on real KEY events only, so `fill()` never opens it;
 *  - Save stays disabled while any rule is incomplete (e.g. a multi-select with nothing ticked);
 *  - Escape closes the whole modal and throws away unsaved rules.
 */
export function renderFilter() {
  document.title = 'Mini Ops — Filter';
  const main = shell('/filter');
  const summary = h('span.filter-summary', {}, describe(saved));
  const funnel = h('button.icon-btn.widget__filter-button', { 'aria-label': 'Advanced filter', onClick: () => openModal(summary) }, '⛃');
  main.append(
    h('h1', {}, 'Sales order filter'),
    h('app-widget-container', {},
      h('div.widget-header', {}, h('span.widget-header__title', {}, 'Sales Orders'), summary, funnel),
      h('p', {}, 'Use the funnel to open the Advanced Filter.')),
  );
}

function describe(rules) {
  if (!rules.length) return 'No rules';
  return `${rules.length} rule${rules.length > 1 ? 's' : ''}: ` +
    rules.map((r) => [r.property, r.operator, Array.isArray(r.value) ? r.value.join(', ') : r.value].filter(Boolean).join(' ')).join('; ');
}

function openModal(summary) {
  const rules = saved.map((r) => ({ ...r, value: Array.isArray(r.value) ? [...r.value] : r.value }));
  const list = h('div.rules');
  const save = h('button.btn.btn-primary', { onClick: doSave }, 'Save');
  const close = () => { backdrop.remove(); document.removeEventListener('keydown', onKey); };
  const onKey = (e) => { if (e.key === 'Escape' && !e.defaultPrevented) close(); };
  const backdrop = h('div.backdrop', {},
    h('div.modal-card', { role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Advanced Filter' },
      h('div.modal-card__header', {}, h('span.modal-card__title', {}, 'Advanced Filter')),
      h('div.modal-card__body', {}, list, h('button.btn', { onClick: () => { rules.push({}); redraw(); } }, 'Add Rule')),
      h('div.modal-card__footer', {}, h('button.btn', { onClick: close }, 'Cancel'), save)));
  document.body.append(backdrop);
  document.addEventListener('keydown', onKey);
  redraw();

  function valid(rule) {
    if (!rule.property || !rule.operator) return false;
    if (NO_VALUE.includes(rule.operator)) return true;
    return Array.isArray(rule.value) ? rule.value.length > 0 : !!rule.value;
  }
  function refreshSave() { save.disabled = !rules.every(valid); }
  function redraw() {
    list.replaceChildren(...rules.map((rule, index) => ruleRow(rule, index)));
    refreshSave();
  }
  function doSave() {
    saved = rules.map((r) => ({ property: r.property, operator: r.operator, ...(NO_VALUE.includes(r.operator) ? {} : { value: r.value }) }));
    emit('filterSaved', { rules: saved });
    summary.textContent = describe(saved);
    close();
  }

  function ruleRow(rule, index) {
    const prop = PROPERTIES.find((p) => p.name === rule.property);
    const input = h('input.form-control', { type: 'text', placeholder: 'Property', value: rule.property ?? '' });
    const box = h('div.property-selector__typeahead', {}, input);
    // Options open on keyup only. `fill()` dispatches an `input` event and no key events,
    // so a filled value never shows the list — `pressSequentially()` does.
    input.addEventListener('keyup', () => {
      box.querySelector('.typeahead-single__options')?.remove();
      const text = input.value.trim().toLowerCase();
      if (!text) return;
      const matches = PROPERTIES.filter((p) => p.name.toLowerCase().includes(text));
      box.append(h('div.typeahead-single__options', {}, matches.map((p) =>
        h('div.typeahead-single__options--item__label', { onClick: () => {
          rule.property = p.name;
          rule.operator = OPERATORS[p.type][0];
          rule.value = p.type === 'multi' ? [] : undefined;
          redraw();
        } }, p.name))));
    });
    input.addEventListener('input', () => { if (rule.property && input.value !== rule.property) { rule.property = undefined; refreshSave(); } });

    const operator = prop ? dropdown(rule.operator, OPERATORS[prop.type], (op) => { rule.operator = op; redraw(); }) : h('div');
    const comparison = h('div.rule-entry__comparison', {}, prop && !NO_VALUE.includes(rule.operator) ? valueControl(prop, rule) : null);
    const bin = h('button.btn.rule-bin', { 'aria-label': 'Remove rule', onClick: () => { rules.splice(index, 1); redraw(); } }, '🗑');
    return h('div.rule-entry', {}, box, operator, comparison, bin);
  }

  function valueControl(prop, rule) {
    if (prop.type === 'text') {
      const input = h('input.form-control', { type: 'text', placeholder: 'Value', value: rule.value ?? '' });
      input.addEventListener('input', () => { rule.value = input.value; refreshSave(); });
      return input;
    }
    if (prop.type === 'single') {
      return dropdown(rule.value ?? 'Select…', prop.options, (v) => { rule.value = v; redraw(); }, 'value-toggle');
    }
    const counter = h('div.select-all');
    const items = h('div.checkbox-list');
    const draw = (filter = '') => {
      counter.textContent = `Select All (${rule.value.length}/${prop.options.length})`;
      items.replaceChildren(...prop.options.filter((o) => o.toLowerCase().includes(filter.toLowerCase())).map((option) => {
        const box = h('input', { type: 'checkbox', checked: rule.value.includes(option) });
        box.addEventListener('change', () => {
          rule.value = box.checked ? [...rule.value, option] : rule.value.filter((v) => v !== option);
          counter.textContent = `Select All (${rule.value.length}/${prop.options.length})`;
          refreshSave();
        });
        return h('label', {}, box, ' ', option);
      }));
    };
    draw();
    const search = prop.search ? h('input.form-control', { type: 'text', placeholder: 'Search values' }) : null;
    search?.addEventListener('input', () => draw(search.value));
    return h('div', {}, search, counter, items);
  }
}

function dropdown(label, options, onPick, id) {
  const toggle = h('button.btn.dropdown-toggle', { type: 'button', id }, label);
  const wrap = h('div.dropdown', {}, toggle);
  toggle.addEventListener('click', () => {
    const open = wrap.querySelector('.dropdown-menu');
    if (open) return open.remove();
    wrap.append(h('div.dropdown-menu', {}, options.map((o) => h('div.dropdown-item', { onClick: () => onPick(o) }, o))));
  });
  return wrap;
}
