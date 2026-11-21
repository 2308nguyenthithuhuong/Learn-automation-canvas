---
id: pw-add-init-script
title: context.addInitScript(fn, arg) — chạy script trong trang trước khi app chạy
cat: B
summary: addInitScript đăng ký một hàm chạy trong MỌI trang của context, trước mọi script của app — để đặt sẵn localStorage, sessionStorage hay cờ trên window.
related: pw-fixtures, pw-browser-context, pw-storage-state, pw-browser-storage, pw-evaluate
---

## Là gì

Đôi khi bạn cần trang ở một trạng thái **ngay từ lúc tải**: đã tắt màn hình hướng dẫn (tour), đã có token trong sessionStorage, đã có một cờ cấu hình. Nếu bạn đặt sau `page.goto`, app đã chạy và đã quyết định hiện tour rồi.

`context.addInitScript(fn)` đăng ký hàm `fn` để Playwright chạy **bên trong trình duyệt**, ở **mọi** trang (và mọi lần tải lại) của context, **trước** mọi script của app. Có `page.addInitScript` cho một trang.

Hàm `fn` chạy trong trình duyệt, không phải trong Node: nó **không thấy** biến của test. Muốn đưa dữ liệu vào, truyền qua tham số thứ hai `arg` (phải chuyển được thành JSON).

## Cú pháp

```ts
await context.addInitScript(() => {
  // chạy trong trình duyệt, trước app
});

await context.addInitScript((data) => {
  // dùng data (bản sao JSON của arg)
}, arg);

await page.addInitScript(fn, arg);   // chỉ cho page này
```

Phải gọi **trước** `page.goto(...)`.

## Ví dụ

Tắt tour cho mọi trang, bằng cách ghi đè fixture `context` (xem [pw-fixtures](#/syntax/pw-fixtures)):

```ts
const test = base.extend({
  context: async ({ context }, use) => {
    await context.addInitScript(() => localStorage.setItem('mini-ops.tourSeen', '1'));
    await use(context);
  },
});
```

Khôi phục sessionStorage đã lưu (storageState không lưu sessionStorage, xem [pw-storage-state](#/syntax/pw-storage-state)):

```ts
const saved: Record<string, string> = { 'mini-ops.token': 'tok_abc', 'mini-ops.user': 'learner' };

await context.addInitScript((entries) => {
  for (const [key, value] of Object.entries(entries)) sessionStorage.setItem(key, value);
}, saved);

const page = await context.newPage();
await page.goto('/');            // app khởi động và thấy token ngay
```

Hàm nhận `entries` là một object bình thường — thử phần vòng lặp ở đây (dùng Map thay cho sessionStorage):

```ts try
const storage = new Map<string, string>();
const entries = { 'mini-ops.token': 'tok_abc', 'mini-ops.user': 'learner' };
for (const [key, value] of Object.entries(entries)) storage.set(key, value);
console.log([...storage.entries()]);
```

## Lỗi hay gặp

- **Dùng biến của test bên trong `fn`**: `addInitScript(() => sessionStorage.setItem('t', token))` → trong trình duyệt `token is not defined`. Truyền qua `arg`: `addInitScript((t) => sessionStorage.setItem('t', t), token)`.
- **Gọi sau `page.goto`**: script chỉ chạy ở lần tải **tiếp theo**. Đặt trước goto (hoặc trong fixture).
- **Truyền `arg` không chuyển được JSON** (hàm, locator, page) → lỗi hoặc thành `{}`.
- **Quên rằng script chạy ở MỌI lần tải**: nếu app tự xoá token khi đăng xuất, lần tải lại sẽ đặt token lại. Đó thường là điều bạn muốn, nhưng cần biết khi test luồng đăng xuất.
- **Nhầm với `page.evaluate`**: `evaluate` chạy **một lần, ngay bây giờ**, trên trang đã tải; `addInitScript` chạy **trước** app ở mọi lần tải.
