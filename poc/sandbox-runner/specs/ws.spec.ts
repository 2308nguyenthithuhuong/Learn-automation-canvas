import { test, expect } from '@playwright/test';

test('capture the WebSocket feed frames', async ({ page }) => {
  const frames: { id: string; battery: number }[] = [];
  page.on('websocket', (ws) => ws.on('framereceived', (f) => frames.push(JSON.parse(String(f.payload)))));
  await page.goto('/');
  await expect.poll(() => frames.length).toBe(3);
  expect(frames.map((f) => f.id)).toEqual(['VB-0040', 'VB-0041', 'VB-0042']);
  await expect(page.locator('#feed')).toHaveText('3');
});
