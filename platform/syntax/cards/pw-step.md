---
id: pw-step
title: test.step — chia test thành các bước có tên
cat: B
summary: await test.step(title, async () => { ... }) gói một đoạn test thành một bước có tên trong báo cáo và trace, và có thể trả về một giá trị.
related: pw-test, pw-test-info, pw-reporter, pw-set-timeout, async-await
---

## Là gì

Một test thật thường dài: đăng nhập, mở grid, lọc, mở chi tiết, kiểm tra. Khi nó fail, báo cáo chỉ nói "dòng 47 lỗi". **`test.step`** đặt **tên** cho từng đoạn, nên báo cáo và trace hiện:

```
✘ open an order
    ✓ sign in (1.2s)
    ✓ open the orders grid (0.8s)
    ✘ check the order status (5.0s)
```

Bạn biết ngay **bước nào** hỏng. Bước cũng giúp ánh xạ test tự động với các bước trong một test case viết tay.

`test.step` trả về **giá trị** mà hàm bên trong trả về, nên bạn có thể viết `const x = await test.step(...)`.

## Cú pháp

```ts
await test.step('tên bước', async () => {
  // các lệnh của bước
});

const value = await test.step('tên bước', async () => {
  return giáTrị;            // test.step trả lại giá trị này
});

await test.step('tên', async () => { ... }, { box: true });  // lỗi chỉ về dòng gọi step
```

## Ví dụ

```ts
test('open an order', async ({ page }) => {
  await test.step('sign in', async () => {
    await page.goto('/');
    await signIn(page);
  });

  const orderId = await test.step('pick the first order', async () => {
    const first = page.locator('#orders-table tbody tr').first();
    return (await first.locator('td').first().textContent())?.trim() ?? '';
  });

  await test.step(`open ${orderId}`, async () => {
    await page.getByRole('row', { name: orderId }).click();
    await expect(page.locator('#order-panel h2')).toHaveText(orderId);
  });
});
```

Bước có thể lồng nhau, và có thể dùng trong hàm tiện ích để mọi test gọi hàm đó đều có bước đẹp:

```ts
async function openGrid(page: Page, name: string): Promise<void> {
  await test.step(`open grid ${name}`, async () => {
    await page.getByRole('link', { name }).click();
    await expect(page.locator('canvas')).toBeVisible();
  });
}
```

Ý tưởng "bọc một hàm, trả lại kết quả của nó" thuần JavaScript — thử ở đây:

```ts try
async function step<T>(title: string, body: () => Promise<T>): Promise<T> {
  console.log(`▶ ${title}`);
  const result = await body();
  console.log(`✓ ${title}`);
  return result;
}
const total = await step('sum the quantities', async () => [3, 5, 4].reduce((a, b) => a + b, 0));
console.log(total); // 12
```

## Lỗi hay gặp

- **Quên `await` trước `test.step`**: bước chạy "song song" với phần còn lại, thứ tự loạn và lỗi có thể bị nuốt. Luôn `await test.step(...)`.
- **Quên `return` khi cần giá trị**: `const id = await test.step('read', async () => { await x.textContent(); })` → `id` là `undefined`.
- **Đặt tên bước chung chung** (`'step 1'`): mất ý nghĩa. Tên nên nói việc làm: `'filter by plant A301'`.
- **Nghĩ step có timeout riêng**: mặc định bước dùng chung ngân sách của test. Bước dài thì nhớ tăng `test.setTimeout` (xem [pw-set-timeout](#/syntax/pw-set-timeout)).
