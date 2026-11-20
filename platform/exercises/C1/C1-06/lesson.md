# C1-06 — `attachStepShot`: bằng chứng cho từng step

Một test case thủ công gồm nhiều **step**, mỗi step có kết quả mong đợi. Khi tự động hoá, người review (và kiểm toán) muốn thấy **bằng chứng** (evidence) của từng step: một screenshot chụp đúng lúc step đó hoàn thành, nằm trong báo cáo, và có tên chỉ rõ thuộc step nào.

`page.screenshot({ path: 'x.png' })` chỉ lưu một file rời ở đâu đó. File này không vào báo cáo và không gắn với step nào.

## [C] `attachStepShot(page, step, name)`

Trong `@fixtures`:

```ts
export async function attachStepShot(page: Page, step: number, name: string): Promise<void> {
  const info = test.info();
  const file = info.outputPath(`step-${step}-….png`);
  await page.screenshot({ path: file });
  await info.attach(`step-${step} — ${name}`, { path: file, contentType: 'image/png' });   // [B] attach
}
```

- Tên attachment luôn có dạng `step-<số> — <tên>`, nên reporter (C7) dò được step nào có bằng chứng.
- Chụp **sau** khi đã kiểm tra kết quả của step. Bằng chứng phải cho thấy trạng thái đúng, không phải trạng thái đang loading.

```ts
await test.step('Step 2: the SO grid is painted', async () => {
  await expect(grid.locator('canvas')).toBeVisible();
  await attachStepShot(page, 2, 'SO grid painted');
});
```

## Đề bài

Test có 3 step. Step 1 (mở app) không cần bằng chứng.

1. Thay hai lời gọi `page.screenshot(...)` bằng `attachStepShot(page, 2, …)` và `attachStepShot(page, 3, …)`.
2. Chụp **sau** assertion của step đó.

## Kiểm tra ẩn

- Báo cáo có attachment `step-2 — …` và `step-3 — …`.
- Không còn `page.screenshot(...)` tự lưu file.
- Hàng SO-10001 thật sự được mở.
