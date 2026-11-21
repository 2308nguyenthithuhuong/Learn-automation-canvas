---
id: pw-check
title: check() / uncheck() — đánh dấu ô checkbox hoặc radio
cat: B
summary: Đưa checkbox/radio về trạng thái đã chọn (check) hoặc bỏ chọn (uncheck) và kiểm tra lại rằng trạng thái đã đổi; không làm gì nếu đã đúng.
related: pw-to-be-checked, pw-get-by-role, pw-click, pw-is-visible
---

## Là gì

**Checkbox** là ô vuông bật/tắt (ví dụ "Prioritized", "Show archived"); **radio** là nút tròn chọn một trong nhiều. Bạn có thể `click()` chúng, nhưng `click()` chỉ **đảo** trạng thái: nếu ô đã được chọn, bấm lại sẽ bỏ chọn.

**`check()`** nói rõ ý định: "ô này phải **được chọn**". Nếu đã chọn, nó không làm gì; nếu chưa, nó bấm, rồi **kiểm tra lại** rằng ô thật sự đã được chọn — không đổi được thì báo lỗi. **`uncheck()`** làm điều ngược lại. **`setChecked(bool)`** chọn theo một biến.

## Cú pháp

```ts
await locator.check();
await locator.uncheck();          // chỉ cho checkbox (radio không bỏ chọn được)
await locator.setChecked(true);   // hoặc false
const on: boolean = await locator.isChecked();   // hỏi trạng thái (không chờ)
```

## Ví dụ

```ts
const prioritized = page.getByRole('checkbox', { name: 'Prioritized' });
await prioritized.check();
await expect(prioritized).toBeChecked();

await prioritized.uncheck();
await expect(prioritized).not.toBeChecked();
```

`getByRole('checkbox', { name })` lấy tên từ nhãn (`<label>`) gắn với ô, nên test đọc gần như câu tiếng Anh.

Chọn theo dữ liệu kịch bản:

```ts
const wanted = { Prioritized: true, 'Show archived': false };
for (const [name, on] of Object.entries(wanted)) {
  await page.getByRole('checkbox', { name }).setChecked(on);
}
```

## Lỗi hay gặp

- **Dùng `click()` để chọn**: nếu ô đã được chọn sẵn (trạng thái lưu từ lần trước), `click()` lại **bỏ chọn**. Dùng `check()`.
- **Checkbox "giả"** làm bằng `<div>` và CSS: `check()` báo *Not a checkbox or radio button*. Tìm phần tử có `role="checkbox"` (getByRole sẽ thấy nếu app làm đúng), hoặc `click()` vào nó rồi assert trạng thái.
- **Ô thật bị ẩn, chỉ nhãn hiển thị**: nhiều giao diện ẩn `<input>` và vẽ ô giả. `getByRole('checkbox', { name })` vẫn tìm được và `check()` bấm qua nhãn; nếu không, bấm vào nhãn.
- **`uncheck()` trên radio** → lỗi. Radio chỉ đổi khi chọn radio khác.
