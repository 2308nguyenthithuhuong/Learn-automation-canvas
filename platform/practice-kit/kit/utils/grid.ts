import { expect, type Locator, type Page } from '@playwright/test';
import { patience } from '../env';
import { selectDashboard, waitForDashboardData, findDashboard } from './dashboard';
import { waitForDialogForm, waitForGridBody, waitForNoSkeleton } from './loading';

/** Height of one canvas row in CSS pixels. Measured on the app, not declared anywhere in its DOM. */
export const CANVAS_ROW_HEIGHT = 25;

/** Escape text for use inside a RegExp. */
export function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** A dashboard widget, found by the exact title in its header. */
export function widget(page: Page, title: string): Locator {
  return page.locator('app-widget-container').filter({
    has: page
      .locator('.widget-header__title')
      .filter({ hasText: new RegExp(`^\\s*${escapeRegExp(title)}\\s*$`) }),
  });
}

/** The details panel header: "Please select a row" until a row is open, then the row's key. */
export function detailsPanelSubject(page: Page): Locator {
  return page.locator('.details-panel .details-panel__header > span');
}

/**
 * Double-click the `row`-th data row (0-based) of a canvas grid and wait until the details panel
 * names a row. Rows are pixels, so the pointer position is the only handle; the click is retried
 * because the canvas becomes visible before it has painted.
 */
export async function openGridRow(page: Page, scope: Locator, row = 0): Promise<void> {
  const canvas = scope.locator('canvas').first();
  await expect(async () => {
    if (!(await waitForGridBody(scope, 10_000))) throw new Error('the grid is empty — no row to open');
    const box = await canvas.boundingBox();
    if (!box) throw new Error('the grid canvas has no bounding box — the widget did not render');
    await page.mouse.dblclick(box.x + 120, box.y + 15 + row * CANVAS_ROW_HEIGHT);
    await expect
      .poll(async () => ((await detailsPanelSubject(page).textContent()) ?? '').trim(), {
        message: 'the details panel never named a row',
        timeout: 3_000,
      })
      .toMatch(/^(?!please select)./i);
  }).toPass({ timeout: 30_000 });
}

/** `openGridRow` at row 0. */
export async function openFirstRow(page: Page, scope: Locator): Promise<void> {
  await openGridRow(page, scope, 0);
}

/**
 * Right-click a canvas row and open its action menu through the "Show Actions" link. The link is
 * clicked inside the retry, because the context menu is re-rendered while the grid repaints.
 */
export async function openRowContextActions(page: Page, scope: Locator, row = 0): Promise<void> {
  const canvas = scope.locator('canvas').first();
  await expect(async () => {
    if (!(await waitForGridBody(scope, 10_000))) throw new Error('the grid is empty — no row to right-click');
    const box = await canvas.boundingBox();
    if (!box) throw new Error('the grid canvas has no bounding box');
    await page.mouse.click(box.x + 120, box.y + 15 + row * CANVAS_ROW_HEIGHT, { button: 'right' });
    const showActions = page.getByRole('link', { name: 'Show Actions' });
    await expect(showActions, `right-click never opened the context menu on row ${row}`).toBeVisible({
      timeout: 3_000,
    });
    await showActions.click({ timeout: 3_000 });
    await expect(page.locator('.action-menu'), 'the action menu did not open').toBeVisible({ timeout: 3_000 });
  }).toPass({ timeout: 30_000 });
}

/** Move the mouse away from the grid headers, whose hover popovers can cover other controls. */
export async function parkPointer(page: Page): Promise<void> {
  await page.mouse.move(5, 700);
}

// ======================================================================================
// Framework helpers for the Ops application (modules C1, C3–C8).
// ======================================================================================

/** The row details panel — the only place a canvas row's values are real DOM. */
export function detailsPanel(page: Page): Locator {
  return page.locator('.details-panel').first();
}

/**
 * Total row count from `.pagination__info` ("Row a - b out of N"); 0 when the grid has no bar.
 * It does NOT wait: read too early (feed still loading) it also returns 0. Wait for the grid first.
 */
export async function totalRowCount(page: Page, scope?: Locator): Promise<number> {
  const bar = (scope ?? page).locator('.pagination__info');
  if (!(await bar.count())) return 0;
  return Number(/out of (\d+)/.exec(await bar.first().innerText())?.[1] ?? 0);
}

/** Close any modal a failed step left open, so the next click can land. Never throws. */
export async function dismissOpenDialogs(page: Page): Promise<void> {
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const close = page.locator('modal-container button.close').last();
    if (!(await close.count())) return;
    await close.click({ timeout: 2_000 }).catch(() => {});
  }
}

/** Click a router link until the URL matches (the first click right after boot can be swallowed). */
export async function clickUntilNavigated(page: Page, link: Locator, url: RegExp): Promise<void> {
  await expect(async () => {
    await link.click();
    await expect(page).toHaveURL(url, { timeout: 2_000 });
  }).toPass({ timeout: 15_000 });
}

// ---------- details panel ----------

/** Expand collapsed accordion sections of the open panel (best-effort, for screenshots). */
export async function expandRowDetailSections(page: Page): Promise<void> {
  const collapsed = detailsPanel(page).locator('.accordion-toggle[aria-expanded="false"]');
  for (let i = (await collapsed.count()) - 1; i >= 0; i -= 1) await collapsed.nth(i).click({ timeout: 3_000 }).catch(() => {});
}

/** Every field the open panel carries, label → value, read in one pass (collapsed sections included). */
export async function rowDetailValues(page: Page): Promise<Record<string, string>> {
  const panel = detailsPanel(page);
  await expect(panel.locator('tr').first(), 'the details panel painted no fields').toBeAttached({ timeout: 15_000 });
  const pairs = await panel.locator('tr').evaluateAll((rows: Element[]) =>
    rows
      .map((row): [string, string] => [
        (row.querySelector('th')?.textContent ?? '').trim().replace(/\s+/g, ' '),
        (row.querySelector('td')?.textContent ?? '').trim().replace(/\s+/g, ' '),
      ])
      .filter(([label]) => label !== ''),
  );
  return Object.fromEntries(pairs);
}

/** One field of the open panel, e.g. `Active Stage`. Fails naming the labels the panel did carry. */
export async function rowDetailValue(page: Page, label: string): Promise<string> {
  const values = await rowDetailValues(page);
  if (label in values) return values[label];
  throw new Error(`no "${label}" field on the row details panel. It carries: ${Object.keys(values).join(', ') || '(nothing)'}`);
}

/** Switch the open panel to a tab (`Details`, `Alerts`, `Comments`) and wait until it is selected. */
export async function openDetailsTab(page: Page, name: string): Promise<void> {
  const tab = detailsPanel(page).locator('span.detail-tabs-area__tabs--title').filter({ hasText: new RegExp(`^\\s*${escapeRegExp(name)}\\s*$`) }).first();
  await expect(tab, `no "${name}" tab on the details panel`).toBeVisible({ timeout: 15_000 });
  await tab.click();
  await expect(tab, `the "${name}" tab did not open`).toHaveClass(/selected/);
}

export interface RowAlert { code: string; description: string; severity: string }

/** Every alert card on the open Alerts tab; `[]` when the tab shows its empty state. */
export async function readRowAlerts(page: Page): Promise<RowAlert[]> {
  const panel = detailsPanel(page);
  await expect(panel.locator('.alert-area__alert-card, .noAlerts').first(), 'the Alerts tab painted nothing').toBeVisible({ timeout: 15_000 });
  return panel.evaluate((root) => {
    const text = (card: Element, suffix: string) => (card.querySelector(`.alert-area__alert-card__alert-information--${suffix}`)?.textContent ?? '').trim();
    return Array.from(root.querySelectorAll('.alert-area__alert-card')).map((card) => ({ code: text(card, 'title'), description: text(card, 'description'), severity: text(card, 'severity--title') }));
  });
}

/** Re-open the grid's first row until `ready(values)` holds: the panel never refreshes on its own. */
export async function panelWhen(page: Page, grid: Locator, ready: (values: Record<string, string>) => boolean, what: string, timeout = 60_000): Promise<Record<string, string>> {
  let values: Record<string, string> = {};
  await expect(async () => {
    await openFirstRow(page, grid);
    await expect(detailsPanel(page).locator('tr').first()).toBeAttached({ timeout: 5_000 });
    values = await rowDetailValues(page);
    if (!ready(values)) throw new Error(`${what} — the panel shows ${JSON.stringify(values).slice(0, 400)}`);
  }).toPass({ timeout: patience(timeout), intervals: [2_000] });
  return values;
}

// ---------- network: feed rows and HTTP payloads ----------

export type FeedRow = Record<string, string>;
const RECORD_SEPARATOR = String.fromCharCode(0x1e);

/**
 * Collect the rows the feed pushes over the WebSocket. Attach BEFORE the first navigation. Rows are
 * keyed by document id (latest wins); only the attributes of the grid's visible columns arrive.
 */
export function captureFeedRows(page: Page): { rows: () => FeedRow[]; entries: () => Array<[string, FeedRow]>; reset: () => void } {
  const rows = new Map<string, FeedRow>();
  page.on('websocket', (socket) => {
    if (!socket.url().includes('/ws/feed')) return;
    socket.on('framereceived', (frame) => {
      if (typeof frame.payload !== 'string') return;
      for (const message of frame.payload.split(RECORD_SEPARATOR)) {
        if (!message.trim()) continue;
        let parsed: { target?: string; item?: { documentId?: string; document?: { Attributes?: Record<string, { Value?: unknown }> } } };
        try { parsed = JSON.parse(message); } catch { continue; }
        const attributes = parsed.item?.document?.Attributes;
        if (parsed.target !== 'Rows' || !attributes) continue;
        const row: FeedRow = {};
        for (const [name, cell] of Object.entries(attributes)) row[name] = String(cell?.Value ?? '');
        rows.set(String(parsed.item?.documentId), row);
      }
    });
  });
  return { rows: () => [...rows.values()], entries: () => [...rows.entries()], reset: () => rows.clear() };
}

/** Collect the text of every successful API response from now on (HTTP-fed tables). */
export function captureApiPayloads(page: Page): () => string {
  const chunks: string[] = [];
  page.on('response', (response) => {
    if (!response.url().includes('/api/') || !response.ok()) return;
    void response.text().then((body) => chunks.push(body)).catch(() => {});
  });
  return () => chunks.join('\n');
}

/** Every distinct value a column was served, read from a captured payload (`"stage_name":"…"`). */
export function servedColumnValues(payload: string, column: string): string[] {
  const matches = payload.matchAll(new RegExp(`"${column}"\\s*:\\s*"([^"]*)"`, 'g'));
  return [...new Set([...matches].map((m) => m[1]))].sort();
}

/**
 * How many rows a canvas has painted, read off the pixels: each scanline is compared with its own
 * first pixel (zebra stripes read as background), inked lines are bucketed by row height, and a
 * near-full-width line in the bottom band (a scrollbar drawn into the canvas) ends the count.
 */
export async function canvasRowCount(scope: Locator): Promise<number> {
  const canvas = scope.locator('canvas').first();
  await expect(canvas, 'no canvas to count rows on').toBeVisible({ timeout: 15_000 });
  return canvas.evaluate((element, rowHeight) => {
    const c = element as HTMLCanvasElement;
    const context = c.getContext('2d');
    if (!context) throw new Error('canvas has no 2d context');
    const { width, height } = c;
    const pixels = context.getImageData(0, 0, width, height).data;
    const inked = Array.from({ length: height }, (_, y) => {
      const line = y * width * 4;
      let count = 0;
      for (let x = 0; x < width; x += 1) {
        const p = line + x * 4;
        if (Math.abs(pixels[p] - pixels[line]) + Math.abs(pixels[p + 1] - pixels[line + 1]) + Math.abs(pixels[p + 2] - pixels[line + 2]) > 60) count += 1;
      }
      return count;
    });
    const track = inked.findIndex((count, y) => y >= height - 16 && count > width * 0.5);
    const end = track === -1 ? height : Math.max(0, track - 3);
    const rows = new Set<number>();
    for (let y = 0; y < end; y += 1) if (inked[y] > 3) rows.add(Math.floor(y / rowHeight));
    return rows.size;
  }, CANVAS_ROW_HEIGHT);
}

// ---------- dashboards, filters and columns ----------

/** A rule of the Advanced Filter. An array value means OR (multi-select properties only). */
export type FilterRule = { property: string; value?: string | string[]; operator?: string };

/** The dashboard's only grid widget, resolved from its definition. */
export async function soleGridWidget(page: Page, dashboard: string): Promise<Locator> {
  const { tableWidgetNames } = await findDashboard(page, dashboard);
  if (tableWidgetNames.length !== 1) throw new Error(`Dashboard "${dashboard}" has ${tableWidgetNames.length} grid widgets — name one with widget().`);
  return widget(page, tableWidgetNames[0]);
}

/**
 * Open a dashboard's grid, filtered to `rules` (REPLACES the shared filter) or `'keep'` (leave the
 * saved filter alone). Returns the widget locator once its data has arrived.
 */
export async function openDashboardGrid(page: Page, rules: FilterRule[] | 'keep', name: string, gridName?: string): Promise<Locator> {
  await dismissOpenDialogs(page);
  if (!/\/ops\/dashboard/.test(page.url())) await clickUntilNavigated(page, page.locator('app-main-navigation a[href$="/ops/dashboard"]'), /\/ops\/dashboard/);
  await selectDashboard(page, name);
  const grid = gridName ? widget(page, gridName) : await soleGridWidget(page, name);
  if (rules !== 'keep') await setGridFilter(page, grid, rules);
  await waitForDashboardData(page, name, 30_000, gridName);
  return grid;
}

const RULE_BIN = 'button.rule-bin';

/** Open the widget's Advanced Filter (retried: the header can reflow while rows arrive). */
export async function openAdvancedFilter(page: Page, scope: Locator): Promise<void> {
  const button = scope.locator('.table-widget__header--filter--rule-builder');
  await expect(async () => {
    await button.click();
    await expect(page.getByText('Advanced Filter', { exact: true })).toBeVisible({ timeout: 2_000 });
  }).toPass({ timeout: 20_000 });
}

/** Save the open Advanced Filter and wait for it to close. */
export async function saveAdvancedFilter(page: Page): Promise<void> {
  const save = page.getByRole('button', { name: 'Save' });
  await expect(save, 'a rule is incomplete — Save is disabled').toBeEnabled();
  await save.click();
  await expect(page.getByText('Advanced Filter', { exact: true })).toHaveCount(0);
}

/** Drop every rule of the open Advanced Filter. */
export async function clearFilterRules(page: Page): Promise<void> {
  const bins = page.locator(RULE_BIN);
  while ((await bins.count()) > 0) await bins.first().click();
  await expect(page.locator('.rule-entry')).toHaveCount(0);
}

/** Append one rule to the open Advanced Filter. The property typeahead needs real key events. */
export async function addFilterRule(page: Page, property: string, { value, operator }: { value?: string | string[]; operator?: string } = {}): Promise<void> {
  const rules = page.locator('.rule-entry');
  const before = await rules.count();
  await page.getByRole('button', { name: 'Add Rule' }).click();
  await expect(rules).toHaveCount(before + 1);
  const rule = rules.nth(before);
  const input = rule.locator('.property-selector__typeahead input');
  await input.click();
  await input.pressSequentially(property, { delay: 30 });
  await rule.locator('.typeahead-single__options--item__label').filter({ hasText: new RegExp(`^\\s*${escapeRegExp(property)}\\s*$`) }).click();
  if (operator) {
    await rule.locator('button.dropdown-toggle').first().click();
    await rule.locator('.dropdown-menu .dropdown-item').filter({ hasText: new RegExp(`^${escapeRegExp(operator)}$`) }).click();
  }
  if (value === undefined) return;
  const comparison = rule.locator('.rule-entry__comparison');
  const values = Array.isArray(value) ? value : [value];
  if (await comparison.getByRole('checkbox').count()) {
    for (const v of values) await comparison.getByRole('checkbox', { name: v, exact: true }).check();
  } else {
    if (values.length > 1) throw new Error(`"${property}" takes free text, so it cannot hold several values`);
    await comparison.locator('input[type="text"]').fill(values[0]);
  }
}

/** Replace a widget's saved filter with exactly `rules`. */
export async function setGridFilter(page: Page, scope: Locator, rules: FilterRule[]): Promise<void> {
  await openAdvancedFilter(page, scope);
  await clearFilterRules(page);
  for (const { property, value, operator } of rules) await addFilterRule(page, property, { value, operator });
  await saveAdvancedFilter(page);
}

/** Read the saved filter without changing it (closed with Escape, which discards — nothing was typed). */
export async function readFilterRules(page: Page, scope: Locator): Promise<FilterRule[]> {
  await openAdvancedFilter(page, scope);
  const rules = await page.locator('.rule-entry').evaluateAll((rows) => rows.map((row) => {
    const property = row.querySelector<HTMLInputElement>('.property-selector__typeahead input')?.value ?? '';
    const operator = row.querySelector('button.dropdown-toggle')?.textContent?.trim() ?? '';
    const text = row.querySelector<HTMLInputElement>('.rule-entry__comparison input[type="text"]')?.value;
    const ticked = Array.from(row.querySelectorAll<HTMLInputElement>('.rule-entry__comparison input[type="checkbox"]'))
      .filter((c) => c.checked).map((c) => (c.parentElement?.textContent ?? '').trim());
    return { property, operator, value: ticked.length ? ticked : text || undefined };
  }));
  await page.keyboard.press('Escape');
  await expect(page.getByText('Advanced Filter', { exact: true })).toHaveCount(0);
  return rules;
}

/** How a rule reads in a message, e.g. `Material Number Contains 1020`. */
export function describeFilterRule(rule: FilterRule): string {
  const value = Array.isArray(rule.value) ? rule.value.join(', ') : rule.value;
  return [rule.property, rule.operator ?? 'Contains', value].filter(Boolean).join(' ');
}

/** ADD rules to the shared filter, keeping what it has; returns the properties actually added. */
export async function addGridFilterRules(page: Page, scope: Locator, rules: FilterRule[]): Promise<string[]> {
  const existing = (await readFilterRules(page, scope)).map((r) => r.property.toLowerCase());
  const missing = rules.filter((r) => !existing.includes(r.property.toLowerCase()));
  if (!missing.length) return [];
  await openAdvancedFilter(page, scope);
  for (const { property, value, operator } of missing) await addFilterRule(page, property, { value, operator });
  await saveAdvancedFilter(page);
  return missing.map((r) => r.property);
}

/** Remove the rules naming `properties` (the undo of `addGridFilterRules`). */
export async function removeGridFilterRules(page: Page, scope: Locator, properties: string[]): Promise<void> {
  if (!properties.length) return;
  const wanted = properties.map((p) => p.toLowerCase());
  await openAdvancedFilter(page, scope);
  const rows = page.locator('.rule-entry');
  for (let i = (await rows.count()) - 1; i >= 0; i -= 1) {
    const property = await rows.nth(i).locator('.property-selector__typeahead input').inputValue();
    if (wanted.includes(property.trim().toLowerCase())) await rows.nth(i).locator(RULE_BIN).click();
  }
  await saveAdvancedFilter(page);
  await waitForNoSkeleton(scope, 15_000).catch(() => {});
}

/**
 * Narrow a widget's SHARED filter to the rows `rules` describe, open the first of them, and hand
 * back `restore()` for a `finally`. Throws (after restoring) when nothing matches.
 * It does NOT navigate: be on that dashboard first (`openDashboardGrid(page, 'keep', dashboard)`).
 */
export async function narrowToRow(page: Page, dashboard: string, rules: FilterRule[]): Promise<{ grid: Locator; restore: () => Promise<void> }> {
  const grid = await soleGridWidget(page, dashboard);
  const added = await addGridFilterRules(page, grid, rules);
  const restore = async () => {
    await dismissOpenDialogs(page);
    await removeGridFilterRules(page, await soleGridWidget(page, dashboard), added);
  };
  try {
    await openFirstRow(page, grid);
  } catch {
    await restore();
    throw new Error(`no row on "${dashboard}" matches ${rules.map(describeFilterRule).join(' AND ')}`);
  }
  return { grid, restore };
}

async function openColumnOptions(page: Page, scope: Locator): Promise<Locator> {
  await scope.locator('.widget-header__menu').click();
  await scope.locator('.widget-menu .dropdown-item').filter({ hasText: 'Column options' }).click();
  const modal = page.locator('modal-container.column-options');
  await expect(modal).toBeVisible();
  return modal;
}

/** The widget's column names, left to right, read from the DOM header. */
export async function gridColumnNames(scope: Locator): Promise<string[]> {
  return (await scope.locator('table.table-header th').allInnerTexts()).map((t) => t.trim());
}

/**
 * Add `property` as a column (the column list is the feed's projection: an attribute that is not a
 * column never arrives). Saved on the server and shared — pair it with `removeGridColumn` in a
 * `finally`. A no-op when the column is already there.
 */
export async function addGridColumn(page: Page, scope: Locator, property: string): Promise<void> {
  const modal = await openColumnOptions(page, scope);
  const names = (await modal.locator('.column-row__name').allInnerTexts()).map((t) => t.trim());
  if (names.includes(property)) { await modal.locator('button.close').click(); return; }
  await modal.getByRole('button', { name: 'Add column' }).click();
  const input = modal.locator('.column-row--new input');
  await input.pressSequentially(property, { delay: 30 });
  await modal.locator('.typeahead-single__options--item__label').filter({ hasText: new RegExp(`^\\s*${escapeRegExp(property)}\\s*$`) }).click();
  await modal.getByRole('button', { name: 'Apply' }).click();
  await expect(modal).toHaveCount(0);
  await expect(scope.locator('table.table-header th').filter({ hasText: property }), 'the grid did not draw the column').toHaveCount(1, { timeout: 15_000 });
}

/** Remove a column added by `addGridColumn`. A no-op when it is not there. */
export async function removeGridColumn(page: Page, scope: Locator, property: string): Promise<void> {
  const modal = await openColumnOptions(page, scope);
  const remove = modal.getByRole('button', { name: `Remove column ${property}`, exact: true });
  if (!(await remove.count())) { await modal.locator('button.close').click(); return; }
  while (await remove.count()) await remove.first().click();
  await modal.getByRole('button', { name: 'Apply' }).click();
  await expect(modal).toHaveCount(0);
  // Wait for the grid to reload with the new layout: a second call on the stale one would put the column back.
  await expect(scope.locator('table.table-header th').filter({ hasText: property })).toHaveCount(0, { timeout: 15_000 });
  await waitForGridBody(scope, 15_000).catch(() => {});
}

// ---------- row actions ----------

/** The open action dialog (the action MENU is a different modal: `.action-select`). */
export function actionDialog(page: Page): Locator {
  return page.locator('modal-container:has(.action-layout)');
}

/** Right-click a row, "Show Actions", pick `action` (`#Action_<id>`), wait until the FORM is loaded. */
export async function openRowActionViaContextMenu(page: Page, scope: Locator, action: string, row = 0): Promise<void> {
  await openRowContextActions(page, scope, row);
  await page.locator('modal-container:has(.action-select)').locator(action).click();
  await expect(actionDialog(page)).toBeVisible();
  await waitForDialogForm(actionDialog(page), action);
}

/** Open the first row, then the panel's Actions button, then `action`; returns the row's `keyField`. */
export async function openRowAction(page: Page, scope: Locator, { action, keyField }: { action: string; keyField: string }): Promise<string> {
  await openFirstRow(page, scope);
  const key = await rowDetailValue(page, keyField);
  await detailsPanel(page).getByRole('button', { name: 'Actions' }).click();
  await page.locator('modal-container:has(.action-select)').locator(action).click();
  await waitForDialogForm(actionDialog(page), action);
  return key;
}

/** Ids of the actions the first row offers to the current role (padlocked ones have no id). */
export async function rowActionIds(page: Page, scope: Locator): Promise<string[]> {
  await openRowContextActions(page, scope);
  const menu = page.locator('modal-container:has(.action-select)');
  await expect(menu.locator('[id^="Action_"]').or(menu.getByRole('heading', { name: /no available actions/i })).first()).toBeVisible();
  const ids = await menu.locator('[id^="Action_"]').evaluateAll((nodes) => nodes.map((n) => n.id));
  await menu.locator('button.close').click();
  return ids;
}

/** The padlocked (withheld) action labels of the first row's menu. */
export async function blockedRowActionLabels(page: Page, scope: Locator): Promise<string[]> {
  await openRowContextActions(page, scope);
  const menu = page.locator('modal-container:has(.action-select)');
  await expect(menu.locator('[id^="Action_"], .action-select__locked').or(menu.getByRole('heading', { name: /no available actions/i })).first()).toBeVisible();
  const labels = (await menu.locator('.action-select__locked').allInnerTexts()).map((t) => t.replace('🔒', '').trim());
  await menu.locator('button.close').click();
  return labels;
}

/** The field labels of the open action form, in order. */
export async function actionFormLabels(page: Page): Promise<string[]> {
  return (await actionDialog(page).locator('.action-field > label').allInnerTexts()).map((t) => t.replace(/\s*\*$/, '').trim());
}

const formField = (page: Page, label: string) => actionDialog(page).locator(`.action-field[data-label="${label}"]`);

/** Type into a text or date field of the action form. */
export async function fillActionFormField(page: Page, label: string, value: string): Promise<void> {
  await formField(page, label).locator('input[type="text"]').fill(value);
}

/** Pick `value` in a dropdown field of the action form. */
export async function chooseActionFormValue(page: Page, label: string, value: string): Promise<void> {
  const field = formField(page, label);
  await field.locator('button.dropdown-toggle').click();
  await field.locator('.dropdown-item').filter({ hasText: new RegExp(`^${escapeRegExp(value)}$`) }).click();
  await expect(field.locator('button.dropdown-toggle')).toHaveText(value);
}

/** Tick a checkbox field of the action form. */
export async function tickActionFormCheckbox(page: Page, label: string): Promise<void> {
  await formField(page, label).getByRole('checkbox').check();
}

/** The options of a dropdown field (opens and closes it). */
export async function actionFormOptions(page: Page, label: string): Promise<string[]> {
  const field = formField(page, label);
  await field.locator('button.dropdown-toggle').click();
  const options = (await field.locator('.dropdown-item').allInnerTexts()).map((t) => t.trim());
  await field.locator('button.dropdown-toggle').click();
  return options;
}

/** Answer the "Are you sure?" confirmation with Yes. */
export async function confirmActionSubmit(page: Page): Promise<void> {
  const confirm = page.locator('modal-container.confirm-dialog');
  await expect(confirm).toBeVisible();
  await confirm.getByRole('button', { name: 'Yes' }).click();
}

/**
 * Submit the open action dialog, confirm, and wait for the COMPLETION toast `toast`. Old toasts
 * are waited out first: a leftover toast from the previous action would otherwise answer for this one.
 */
export async function submitRowAction(page: Page, toast: RegExp): Promise<void> {
  await expect(page.locator('#toast-container > *'), 'old toasts are still on screen').toHaveCount(0, { timeout: 15_000 });
  const dialog = actionDialog(page);
  await dialog.getByRole('button', { name: 'Submit' }).click();
  await confirmActionSubmit(page);
  await expect(page.locator('#toast-container'), 'the action never reported completion').toContainText(toast, { timeout: 20_000 });
}

/** Try each Reason the form offers (preferred first) until one is accepted; then run it. */
export async function submitActionTryingEachReason(page: Page, preferredFirst: string[] = [], label = 'Reason'): Promise<string> {
  const offered = await actionFormOptions(page, label);
  const order = [...preferredFirst.filter((p) => offered.includes(p)), ...offered.filter((o) => !preferredFirst.includes(o))];
  const dialog = actionDialog(page);
  for (const reason of order) {
    await chooseActionFormValue(page, label, reason);
    await dialog.getByRole('button', { name: 'Submit' }).click();
    const confirm = page.locator('modal-container.confirm-dialog');
    const rejected = dialog.locator('.action-layout__error');
    await expect(confirm.or(rejected.filter({ hasText: /\S/ })).first()).toBeVisible();
    if (await confirm.isVisible()) {
      await confirm.getByRole('button', { name: 'Yes' }).click();
      await expect(dialog).toHaveCount(0);
      return reason;
    }
  }
  throw new Error(`No ${label} was accepted — tried: ${order.join(', ')}`);
}
