---
id: pw-keyboard
title: press(key) / page.keyboard.press(key) — nhấn một phím
cat: B
summary: Nhấn một phím hoặc tổ hợp phím (Enter, Escape, Tab, Control+A…), vào một phần tử cụ thể (locator.press) hoặc vào chỗ đang được focus (page.keyboard).
related: pw-press-sequentially, pw-fill, pw-mouse, pw-to-be-visible
---

## Là gì

Nhiều thao tác bàn phím không phải "gõ chữ": **Enter** để gửi form, **Escape** để đóng hộp thoại hay menu, **Tab** để chuyển ô, **Control+A** để chọn hết. Playwright có hai cách nhấn phím:

- **`locator.press(key)`**: focus vào phần tử đó trước, rồi nhấn phím. Dùng khi bạn biết phím dành cho ô nào.
- **`page.keyboard.press(key)`**: nhấn vào **chỗ đang được focus** trên trang. Dùng cho phím "toàn trang" như Escape đóng popup.

## Cú pháp

```ts
await locator.press('Enter');
await page.keyboard.press('Escape');
await page.keyboard.press('Control+A');          // tổ hợp: nối bằng dấu +
await page.keyboard.press('Shift+Tab');
await page.keyboard.down('Shift'); /* ... */ await page.keyboard.up('Shift');  // giữ phím
await page.keyboard.type('SO-1');                // gõ chữ vào chỗ đang focus
```

Tên phím hay dùng: `Enter`, `Escape`, `Tab`, `Backspace`, `Delete`, `ArrowDown`, `ArrowUp`, `ArrowLeft`, `ArrowRight`, `Home`, `End`, `PageDown`, `Space` (hoặc `' '`), `F2`, chữ đơn `a`…`z`. Phím bổ trợ: `Shift`, `Control`, `Alt`, `Meta`, và `ControlOrMeta` (Control trên Windows/Linux, Command trên macOS).

## Ví dụ

Gửi form tìm kiếm bằng Enter:

```ts
const search = page.getByPlaceholder('Search orders');
await search.fill('SO-10003');
await search.press('Enter');
```

Đóng popup bằng Escape rồi kiểm tra nó đã đóng:

```ts
await page.getByRole('button', { name: 'Row actions' }).click();
await expect(page.getByRole('menu')).toBeVisible();
await page.keyboard.press('Escape');
await expect(page.getByRole('menu')).toBeHidden();
```

Chọn hết và xoá nội dung của một ô:

```ts
await input.press('ControlOrMeta+A');
await input.press('Backspace');
```

## Lỗi hay gặp

- **Viết tên phím sai**: `'Esc'`, `'enter'`, `'ESC'` → lỗi *Unknown key*. Tên phím phân biệt hoa thường: `'Escape'`, `'Enter'`.
- **`page.keyboard.press` khi không có gì được focus**: phím đi vào `body`, ô nhập không nhận được. Dùng `locator.press` hoặc bấm vào ô trước.
- **Dùng `pressSequentially('Enter')`**: gõ năm chữ E, n, t, e, r. Phím đặc biệt luôn dùng `press`.
- **Tổ hợp viết bằng khoảng trắng**: `'Control A'` sai, phải là `'Control+A'`.
- **Kiểm tra ngay sau Escape mà không chờ**: popup đóng có hiệu ứng. Dùng `await expect(...).toBeHidden()`, không dùng `isVisible()`.
