---
id: pw-click
title: click() / dblclick() / click({ button: 'right' }) — bấm chuột vào phần tử
cat: B
summary: Bấm (một lần, hai lần, chuột phải) vào phần tử của locator; Playwright tự chờ phần tử sẵn sàng, có thể đặt timeout riêng.
related: pw-auto-waiting, pw-hover, pw-mouse, pw-timeouts, pw-reading-errors, pw-strict-mode
---

## Là gì

**`locator.click()`** bấm chuột trái vào giữa phần tử, đúng như người dùng. Trước khi bấm, Playwright **tự chờ** phần tử: có mặt, hiển thị, đứng yên, được bật, và không bị thứ khác che (xem [pw-auto-waiting](#/syntax/pw-auto-waiting)).

Các biến thể:
- **`dblclick()`**: bấm đúp — ví dụ mở chi tiết một dòng.
- **`click({ button: 'right' })`**: bấm chuột phải — mở menu ngữ cảnh.
- **`click({ timeout })`**: cho riêng lần bấm này thời gian chờ khác với `actionTimeout` của config.

## Cú pháp

```ts
await locator.click();
await locator.dblclick();
await locator.click({ button: 'right' });              // 'left' (mặc định) | 'right' | 'middle'
await locator.click({ timeout: 10_000 });              // chờ tối đa 10 s cho lần này
await locator.click({ modifiers: ['Shift'] });          // giữ phím khi bấm
await locator.click({ position: { x: 10, y: 5 } });     // bấm tại điểm cách góc trên-trái
```

## Ví dụ

```ts
await page.getByRole('button', { name: 'Login', exact: true }).click();

const rows = page.locator('tr.row');
await rows.filter({ hasText: 'SO-10002' }).dblclick();                 // mở chi tiết
await expect(page.locator('#row-detail')).toHaveText('Opened SO-10002');

await rows.filter({ hasText: 'PO-20001' }).click({ button: 'right' }); // menu ngữ cảnh
await page.getByRole('link', { name: 'Show Actions' }).click();
```

Nút chỉ bật sau khi tải dữ liệu chậm — cho riêng lần này chờ lâu hơn:

```ts
await page.getByRole('button', { name: 'Export' }).click({ timeout: 15_000 });
```

## Đọc log khi click() hết thời gian

Khi không bấm được, Playwright in **nhật ký các lần thử**. Đọc từ dưới lên:

```ts
// Error: locator.click: Timeout 5000ms exceeded.
// Call log:
//   - waiting for getByRole('button', { name: 'Save' })
//   -   locator resolved to <button disabled class="btn">Save</button>
//   - attempting click action
//   -   element is not enabled          ← lý do thật
//   - retrying click action, attempt #2
```

| Dòng cuối trong log | Nghĩa | Hướng sửa |
|---|---|---|
| `waiting for ...` (không có `resolved`) | không tìm thấy phần tử | locator sai, hoặc phần tử ở màn hình khác |
| `element is not visible` | có trong DOM nhưng ẩn | mở vùng chứa nó trước |
| `element is not enabled` | nút bị tắt | thực hiện bước làm nút bật (điền đủ form…) |
| `<div class="overlay"> intercepts pointer events` | thứ khác che phía trên | đóng popup / chờ lớp phủ biến mất |
| `element is not stable` | đang chạy hiệu ứng | thường tự hết; nếu không, chờ hiệu ứng xong |

## Lỗi hay gặp

- **Quên `await`**: lệnh sau chạy trước khi bấm xong; test có thể kết thúc trước cả cú bấm.
- **Dùng `force: true` để "sửa" timeout**: bỏ qua kiểm tra, bấm cả khi nút bị che hay bị tắt — test xanh nhưng không chứng minh người dùng làm được. Tìm lý do trong log.
- **Bấm hai lần `click()` thay cho `dblclick()`**: app nghe sự kiện `dblclick` sẽ không phản ứng. Dùng `dblclick()`.
- **Tăng `timeout` khi lỗi là strict mode violation**: chờ lâu hơn không làm bớt phần tử. Sửa locator.
- **Click vào phần tử trong canvas**: canvas là một bức ảnh, không có nút bên trong để locator tìm. Dùng [page.mouse](#/syntax/pw-mouse) với toạ độ.
