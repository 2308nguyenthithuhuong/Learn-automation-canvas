// The widget's Advanced Filter (rule builder) and Column options — both saved on the SERVER and
// shared by everyone who uses the dashboard. Same traps as the stand-alone Filter screen:
// the property typeahead opens on key events only, Save stays disabled while a rule is unbound,
// Escape closes the whole dialog and discards unsaved rules. Column options let you add the same
// column twice (no error) — idempotency is the caller's job.
import { emit, h } from '../../app.js';
import { api } from '../../client.js';
import { modal } from './common.js';

const NO_VALUE = ['Is empty', 'Is not empty'];
const operatorsFor = (property, options) => (options[property] ? ['Is', 'Is not', 'Is empty', 'Is not empty'] : ['Contains', 'Is', 'Is not', 'Is empty', 'Is not empty']);

function typeahead(names, value, onPick, className = 'property-selector__typeahead') {
  const input = h('input.form-control', { type: 'text', placeholder: 'Property', value: value ?? '' });
  const box = h(`div.${className}`, { style: 'position:relative' }, input);
  input.addEventListener('keyup', () => {
    box.querySelector('.typeahead-single__options')?.remove();
    const text = input.value.trim().toLowerCase();
    if (!text) return;
    box.append(h('div.typeahead-single__options', {}, names.filter((n) => n.toLowerCase().includes(text)).map((n) =>
      h('div.typeahead-single__options--item__label', { onClick: () => { input.value = n; box.querySelector('.typeahead-single__options')?.remove(); onPick(n); } }, n))));
  });
  return { box, input };
}

function dropdown(label, items, onPick) {
  const toggle = h('button.btn.dropdown-toggle', { type: 'button' }, label);
  const wrap = h('div.dropdown', {}, toggle);
  toggle.addEventListener('click', () => {
    const open = wrap.querySelector('.dropdown-menu');
    if (open) return open.remove();
    wrap.append(h('div.dropdown-menu', {}, items.map((i) => h('div.dropdown-item', { onClick: () => onPick(i) }, i))));
  });
  return wrap;
}

/** Open the Advanced Filter for a widget. `onSaved()` runs after the rules are stored. */
export function openAdvancedFilter(meta, onSaved) {
  const rules = meta.filter.map((r) => ({ ...r, value: Array.isArray(r.value) ? [...r.value] : r.value }));
  const list = h('div.rules');
  const save = h('button.btn.btn-primary', { onClick: doSave }, 'Save');
  const { close } = modal('advanced-filter', 'Advanced Filter', h('div', {}, list, h('button.btn', { onClick: () => { rules.push({}); redraw(); } }, 'Add Rule')), [h('button.btn', { onClick: () => finish() }, 'Cancel'), save]);
  const onKey = (e) => { if (e.key === 'Escape') finish(); };
  document.addEventListener('keydown', onKey);
  const finish = () => { document.removeEventListener('keydown', onKey); close(); };
  redraw();

  function valid(r) {
    if (!r.property || !r.operator) return false;
    if (NO_VALUE.includes(r.operator)) return true;
    return Array.isArray(r.value) ? r.value.length > 0 : !!r.value;
  }
  function redraw() {
    list.replaceChildren(...rules.map(row));
    save.disabled = !rules.every(valid);
  }
  function row(rule, index) {
    const { box } = typeahead(meta.properties, rule.property, (name) => {
      rule.property = name;
      rule.operator = operatorsFor(name, meta.options)[0];
      rule.value = meta.options[name] ? [] : '';
      redraw();
    });
    const operator = rule.property ? dropdown(rule.operator, operatorsFor(rule.property, meta.options), (op) => { rule.operator = op; redraw(); }) : h('div');
    const comparison = h('div.rule-entry__comparison');
    if (rule.property && !NO_VALUE.includes(rule.operator)) {
      if (meta.options[rule.property]) {
        const counter = h('div.select-all', {}, `Select All (${rule.value.length}/${meta.options[rule.property].length})`);
        comparison.append(counter, ...meta.options[rule.property].map((option) => {
          const check = h('input', { type: 'checkbox', checked: rule.value.includes(option) });
          check.addEventListener('change', () => {
            rule.value = check.checked ? [...rule.value, option] : rule.value.filter((v) => v !== option);
            counter.textContent = `Select All (${rule.value.length}/${meta.options[rule.property].length})`;
            save.disabled = !rules.every(valid);
          });
          return h('label', { style: 'display:block' }, check, ' ', option);
        }));
      } else {
        const input = h('input.form-control', { type: 'text', placeholder: 'Value', value: rule.value ?? '' });
        input.addEventListener('input', () => { rule.value = input.value; save.disabled = !rules.every(valid); });
        comparison.append(input);
      }
    }
    const bin = h('button.btn.btn-outline-secondary.mdi-trash-can-outline.rule-bin', { 'aria-label': 'Remove rule', onClick: () => { rules.splice(index, 1); redraw(); } }, '🗑');
    return h('div.rule-entry', {}, box, operator, comparison, bin);
  }
  async function doSave() {
    const clean = rules.map((r) => ({ property: r.property, operator: r.operator, ...(NO_VALUE.includes(r.operator) ? {} : { value: r.value }) }));
    await api(`/api/ops/widgets/${meta.id}/filter`, { method: 'PUT', body: { rules: clean } });
    emit('widgetFilterSaved', { widget: meta.id, rules: clean });
    finish();
    onSaved();
  }
}

/** Open Column options for a widget. Apply stores the layout on the server. */
export function openColumnOptions(meta, onSaved) {
  const columns = [...meta.columns];
  const list = h('div.column-list');
  const apply = h('button.btn.btn-primary', { onClick: doApply }, 'Apply');
  const { close } = modal('column-options', 'Column options', h('div', {}, list, h('button.btn.add-column', { onClick: addRow }, 'Add column')), [h('button.btn', { onClick: () => close() }, 'Cancel'), apply]);
  let adding = null;
  redraw();

  function redraw() {
    list.replaceChildren(...columns.map((name, index) => h('div.column-row', { style: 'display:flex;gap:8px;align-items:center;padding:4px 0' },
      h('span.column-row__name', { style: 'flex:1' }, name),
      h('button.btn.column-row__remove', { 'aria-label': `Remove column ${name}`, onClick: () => { columns.splice(index, 1); redraw(); } }, '🗑'))));
    if (adding) list.append(adding);
    apply.disabled = !!adding;
  }
  function addRow() {
    const { box } = typeahead(meta.properties, '', (name) => { columns.unshift(name); adding = null; redraw(); }, 'column-row__typeahead');
    adding = h('div.column-row.column-row--new', { style: 'padding:4px 0' }, box);
    redraw();
  }
  async function doApply() {
    await api(`/api/ops/widgets/${meta.id}/columns`, { method: 'PUT', body: { columns } });
    emit('widgetColumnsSaved', { widget: meta.id, columns });
    close();
    onSaved();
  }
}
