import { h, scenario, shell } from '../app.js';

const WEEKS = ['W01', 'W02', 'W03', 'W04', 'W05', 'W06', 'W07', 'W08'];
const FROZEN_WEEKS = 2;

/** Projected stock per material and week. The meaning of a cell is only in its colour. */
const PROJECTION = [
  { material: '102010', target: 150, weeks: [210, 190, 170, 160, 155, 180, 200, 175] },
  { material: '102047', target: 200, weeks: [-40, 120, 180, -15, 260, 210, -80, 150] },
  { material: '102084', target: 100, weeks: [90, 60, 40, -5, -30, 20, 110, 130] },
  { material: '102031', target: 300, weeks: [320, 310, 305, 290, 280, 340, 360, 300] },
  { material: '102068', target: 80, weeks: [-10, -20, 75, 85, 90, -1, 60, 95] },
  { material: '102015', target: 50, weeks: [55, 52, 50, 49, 0, 51, 70, -12] },
];

/** Colour themes. A spec that hard-codes one theme's colours breaks on the other. */
const THEMES = {
  classic: { frozen: '#c9d3e0', belowTarget: '#f6d58e', belowZero: '#f1a1a1', onTarget: '#ffffff' },
  contrast: { frozen: '#7a8aa0', belowTarget: '#ffb000', belowZero: '#d62828', onTarget: '#e8f5e9' },
  pastel: { frozen: '#dfe7f1', belowTarget: '#fde9b8', belowZero: '#f9c7c7', onTarget: '#f4fbf4' },
};

const LEGEND = [
  { key: 'frozen', label: 'Frozen horizon' },
  { key: 'belowTarget', label: 'Below target' },
  { key: 'belowZero', label: 'Below zero' },
  { key: 'onTarget', label: 'On target' },
];

function classify(value, target, week) {
  if (week < FROZEN_WEEKS) return 'frozen';
  if (value < 0) return 'belowZero';
  if (value < target) return 'belowTarget';
  return 'onTarget';
}

/**
 * Inventory projection (colour table): cell backgrounds carry the meaning, explained by a legend
 * of labelled swatches. Colours come from a stylesheet with class names that change on every load,
 * so neither the class names nor inline styles say anything: only the computed style does.
 *
 * Scenario knob: theme ('classic' | 'contrast' | 'pastel').
 */
export function renderColours() {
  document.title = 'Mini Ops — Inventory projection';
  const main = shell('/colours');
  const theme = THEMES[scenario.theme] ?? THEMES.classic;

  const salt = Math.random().toString(36).slice(2, 7);
  const cls = Object.fromEntries(LEGEND.map((l, i) => [l.key, `p${salt}${i}`]));
  const css = [
    '.projection { border-collapse: collapse; font-size: 13px; }',
    '.projection th, .projection td { border: 1px solid #d5dde6; padding: 4px 10px; text-align: right; min-width: 52px; }',
    '.projection th { background: #f7f9fb; }',
    '.projection td.material { text-align: left; }',
    '.legend { display: flex; gap: 18px; margin: 12px 0; font-size: 13px; }',
    '.legend-item { display: flex; gap: 6px; align-items: center; }',
    '.legend-swatch { display: inline-block; width: 16px; height: 16px; border: 1px solid #b8c2cc; }',
    ...LEGEND.map((l) => `.${cls[l.key]} { background-color: ${theme[l.key]}; }`),
  ].join('\n');

  const legend = h('div.legend', { 'aria-label': 'Legend' },
    ...LEGEND.map((l) => h('span.legend-item', {}, h(`span.legend-swatch.${cls[l.key]}`), h('span.legend-label', {}, l.label))));

  const table = h('table.projection', { 'aria-label': 'Inventory projection' },
    h('thead', {}, h('tr', {}, h('th', {}, 'Material'), h('th', {}, 'Target'), ...WEEKS.map((w) => h('th', {}, w)))),
    h('tbody', {}, ...PROJECTION.map((row) =>
      h('tr', { 'data-material': row.material },
        h('td.material', {}, row.material),
        h('td.target', {}, String(row.target)),
        ...row.weeks.map((value, i) => h(`td.${cls[classify(value, row.target, i)]}`, {}, String(value)))))));

  main.append(h('style', {}, css), h('h1', {}, 'Inventory projection'), legend, table);
}
