// Smoke test of the learning UI itself: register → choose a start level → open an exercise →
// run the starter (expect FAIL with explanations) → run the solution (expect PASS).
// Usage: node scripts/ui-smoke.mjs [exerciseId]   (the server must be running)
import { chromium } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

const id = process.argv[2] ?? 'C2-03';
const UI = 'http://127.0.0.1:4400';
const module = id.split('-')[0];
const solution = fs.readFileSync(path.join(import.meta.dirname, '..', 'exercises', module, id, 'solution.ts'), 'utf-8');
const user = `smoke${Date.now().toString(36)}`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
await page.goto(`${UI}/#/register`);
await page.locator('#dn').fill('Smoke Test');
await page.locator('#un').fill(user);
await page.locator('#pw').fill('smoke-pass');
await page.getByRole('button', { name: 'Tạo tài khoản' }).click();
await page.getByText('Bạn muốn bắt đầu từ đâu?').waitFor();
await page.locator('[data-level="C1"]').click();
await page.getByText('Lộ trình của bạn').waitFor();
await page.screenshot({ path: path.join(import.meta.dirname, '..', 'data', 'ui-catalog.png'), fullPage: true });

await page.goto(`${UI}/#/ex/${id}`);
await page.locator('#code').waitFor();
await page.locator('#run').click();
await page.locator('.verdict').waitFor({ timeout: 120_000 });
console.log('starter verdict:', (await page.locator('.verdict').innerText()).trim());
await page.screenshot({ path: path.join(import.meta.dirname, '..', 'data', 'ui-starter.png'), fullPage: true });

await page.locator('#code').fill(solution);
await page.locator('#run').click();
await page.locator('.verdict').filter({ hasText: /PASS|FAIL|Chưa|Không/ }).waitFor({ timeout: 120_000 });
await page.waitForFunction(() => !document.querySelector('#run')?.disabled);
console.log('solution verdict:', (await page.locator('.verdict').innerText()).trim());
await page.screenshot({ path: path.join(import.meta.dirname, '..', 'data', 'ui-solution.png'), fullPage: true });
await browser.close();
