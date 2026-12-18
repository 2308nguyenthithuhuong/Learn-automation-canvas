// Smoke test of the static demo build: choose a start level, open a lesson, press Run (expect the
// "run locally" notice), open Mini Ops through its open-in-a-new-tab button and use the canvas grid there.
// Usage: node scripts/static-smoke.mjs [baseUrl]   (default http://127.0.0.1:4500)
import { chromium } from '@playwright/test';
import path from 'node:path';

const BASE = process.argv[2] ?? 'http://127.0.0.1:4500';
const shots = path.join(import.meta.dirname, '..', 'data');
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1400, height: 900 } });
const page = await context.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));

await page.goto(`${BASE}/#/login`);
// A first visit lands on the introduction; its call to action leads to the start-level picker.
await page.locator('.hero').waitFor();
await page.locator('.hero-cta .btn-primary').click();
await page.getByText('Bạn muốn bắt đầu từ đâu?').waitFor();
await page.locator('[data-level="B1"]').click();
await page.getByText('Lộ trình của bạn').waitFor();
console.log('catalog exercise links:', await page.locator('a.ex').count());
await page.screenshot({ path: path.join(shots, 'static-catalog.png'), fullPage: true });

await page.goto(`${BASE}/#/ex/C2-03`);
await page.locator('#code').waitFor();
await page.locator('#run').click();
console.log('run notice:', (await page.locator('#result h4').innerText()).trim());

const [popup] = await Promise.all([page.waitForEvent('popup'), page.locator('#preview').click()]);
await popup.locator('.canvas-sheet canvas').waitFor();
const box = await popup.locator('.canvas-sheet canvas').boundingBox();
await popup.mouse.dblclick(box.x + 120, box.y + 15 + 2 * 25);
await popup.locator('.details-panel__header > span', { hasText: 'SO-10003' }).waitFor();
await popup.getByRole('link', { name: 'Dashboard' }).click();
await popup.getByRole('heading', { name: 'Order Management' }).waitFor();
console.log('mini ops url after navigation:', popup.url());
await popup.screenshot({ path: path.join(shots, 'static-miniops.png') });

await page.goto(`${BASE}/#/ex/B1-01`);
await page.locator('#quiz').waitFor();
console.log('quiz questions:', await page.locator('#quiz .q').count());
console.log('page errors:', errors.length ? errors : 'none');
await browser.close();
