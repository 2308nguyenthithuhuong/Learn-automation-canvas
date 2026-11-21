---
id: pw-browser-storage
title: sessionStorage / window — đọc dữ liệu app cất trong trình duyệt
cat: B
summary: sessionStorage là "ngăn kéo" chuỗi key→value của một tab; đọc nó (và các biến trên window) qua page.evaluate.
related: pw-evaluate, pw-storage-state, pw-add-init-script, pw-request, object-literal
---

## Là gì

Nhiều app cất thông tin đăng nhập ngay trong trình duyệt:

- **`localStorage`** — ngăn kéo key→value, **còn lại** sau khi đóng tab.
- **`sessionStorage`** — giống vậy nhưng **chỉ sống trong một tab**; đóng tab là mất. Mỗi giá trị là **chuỗi** (string).
- **`window.<tên>`** — biến toàn cục app tự gắn, ví dụ `window.APP_CONFIG`.

Test cần đọc chúng để: lấy token gọi API, kiểm tra ai đang đăng nhập, lưu phiên để test sau dùng lại. Các thứ này chỉ có trong trình duyệt, nên luôn đọc **qua [page.evaluate](#/syntax/pw-evaluate)**.

## Cú pháp

```ts
// inside the browser (in page.evaluate):
sessionStorage.getItem(key)            // → string, or null if the key is absent
sessionStorage.setItem(key, value)     // value must be a string
Object.entries(sessionStorage)         // → [[key, value], ...]

// from the test:
const token = await page.evaluate(() => sessionStorage.getItem('mini-ops.token'));
const all   = await page.evaluate(() => Object.fromEntries(Object.entries(sessionStorage)));
```

## Ví dụ

### 1. Đọc token rồi dùng nó gọi API

```ts
const token = await page.evaluate(() => sessionStorage.getItem('mini-ops.token'));
expect(token, 'the page should have stored a session token').toBeTruthy();
const response = await page.request.get('/api/feed/summary', {
  headers: { Authorization: `Bearer ${token}` },
});
```

### 2. Lấy toàn bộ sessionStorage thành một object

```ts
const entries = await page.evaluate(() => Object.fromEntries(Object.entries(sessionStorage)));
// { 'mini-ops.token': 'tok_ab12', 'mini-ops.user': 'learner', ... }
expect(entries['mini-ops.token']).toMatch(/^tok_/);
```

Vì sao cần? [`context.storageState()`](#/syntax/pw-storage-state) lưu cookie và localStorage **nhưng không lưu sessionStorage**. App giữ token trong sessionStorage thì bạn phải tự lưu object này, rồi trả lại bằng [addInitScript](#/syntax/pw-add-init-script).

### 3. `Object.entries` / `Object.fromEntries` — thử ngay

Một object thường cư xử giống sessionStorage ở đây:

```ts try
const storage: Record<string, string> = { 'mini-ops.token': 'tok_ab12', 'mini-ops.user': 'learner' };
const pairs = Object.entries(storage);
console.log(pairs);                       // [[key, value], ...]
const back = Object.fromEntries(pairs);
console.log(back['mini-ops.user']);       // learner
console.log(back['missing'] ?? null);     // null — like getItem on an absent key
```

### 4. Biến trên window

```ts
const config = await page.evaluate(() => window.APP_CONFIG);   // undefined until the app has booted
```

## Lỗi hay gặp

- **Gọi `sessionStorage.getItem(...)` trực tiếp trong test** → `ReferenceError: sessionStorage is not defined`. Test chạy trong Node; phải bọc trong `page.evaluate`.
- **Đọc trước `page.goto`**: trang `about:blank` chưa có gì của app (thậm chí có thể báo lỗi bảo mật). Mở trang và chờ app đăng nhập xong trước.
- **Quên rằng giá trị là chuỗi**: `getItem('count')` trả `'12'`, không phải `12`. Đổi bằng `Number(...)`, `JSON.parse(...)`.
- **Mong `storageState` mang theo sessionStorage**: không. Xem ví dụ 2.
- **Đọc sai tab**: mỗi `page` (tab) có sessionStorage riêng; tab mới mở bằng `browser.newPage()` thì trống.
