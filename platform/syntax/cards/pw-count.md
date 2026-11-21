---
id: pw-count
title: locator.count() — đếm có bao nhiêu phần tử khớp
cat: B
summary: Trả về số phần tử locator đang khớp ngay lúc gọi (không chờ); muốn khẳng định số lượng thì dùng toHaveCount.
related: pw-to-have-count, pw-first-nth, pw-web-first-assertions, pw-text-content
---

## Là gì

**`locator.count()`** trả lời "ngay lúc này trên trang có bao nhiêu phần tử khớp?". Kết quả là một số (`number`). Khác với hầu hết hàm Playwright, nó **không chờ**: nếu bảng chưa kịp tải, bạn nhận `0` ngay lập tức.

Vì vậy hãy phân biệt:
- **Cần một con số để dùng tiếp** (vòng lặp, in log, tính toán) → `count()`.
- **Cần kiểm tra số lượng** ("bảng phải có 3 dòng") → [`await expect(locator).toHaveCount(3)`](#/syntax/pw-to-have-count), nó tự chờ.

## Cú pháp

```ts
const n: number = await locator.count();
```

## Ví dụ

Chờ trước, rồi đếm và duyệt:

```ts
const rows = page.locator('tbody tr');
await expect(rows.first()).toBeVisible();     // chờ có ít nhất một dòng
const n = await rows.count();
console.log(`grid shows ${n} rows`);
for (let i = 0; i < n; i++) {
  console.log(i, await rows.nth(i).innerText());
}
```

So sánh hai số đếm (cả hai đều là giá trị, nên dùng value assertion):

```ts
const before = await page.locator('.alert').count();
await page.getByRole('button', { name: 'Refresh' }).click();
await expect(page.locator('.alert')).toHaveCount(before + 1);   // chờ tới khi thêm một
```

## So sánh

| | `await locator.count()` | `await expect(locator).toHaveCount(n)` |
|---|---|---|
| Kết quả | một số | pass / fail |
| Chờ | không | có, tới `expect.timeout` |
| Dùng khi | cần con số | cần khẳng định |

## Lỗi hay gặp

- **`expect(await rows.count()).toBe(3)`**: đọc một lần, không chờ → fail ngẫu nhiên khi bảng tải chậm. Viết `await expect(rows).toHaveCount(3)`.
- **Quên `await`**: `rows.count() > 0` so sánh một Promise với 0 → luôn `false`.
- **Đếm cả phần tử ẩn**: CSS locator đếm mọi phần tử trong DOM. Muốn đếm phần tử đang hiển thị: thêm `:visible` hoặc dùng `getByRole`.
- **Vòng lặp trên danh sách đang thay đổi**: nếu bảng còn đang tải trong lúc lặp, `nth(i)` có thể trỏ sang dòng khác. Chờ số lượng ổn định trước.
