---
id: pw-evaluate
title: page.evaluate(fn, arg) — chạy một đoạn code BÊN TRONG trình duyệt
cat: B
summary: Gửi một hàm vào trang web, chạy nó ở đó (có document, window, sessionStorage) và mang kết quả về test.
related: pw-locator-evaluate, pw-browser-storage, pw-wait-for-function, pw-add-init-script, arrow-function, async-await
---

## Là gì

Một test Playwright chạy ở **hai nơi khác nhau** — gọi là hai **runtime** (môi trường chạy code):

| | Node (file `.spec.ts` của bạn) | Trình duyệt (trang web đang test) |
|---|---|---|
| Có `page`, `expect`, `fs` (đọc ghi file) | ✅ | ❌ |
| Có `document`, `window`, `sessionStorage` | ❌ | ✅ |
| Biến bạn khai báo trong test | ✅ | ❌ (phải truyền qua `arg`) |

Bình thường bạn chỉ "nhìn" trang qua locator. Nhưng có những thứ không hiện trên màn hình: tiêu đề tab, một biến cấu hình trên `window`, token đăng nhập trong `sessionStorage`… Khi đó dùng **`page.evaluate(fn)`**: Playwright **gửi hàm `fn` sang trình duyệt**, chạy nó ở đó, rồi gửi **kết quả** về Node. Kết quả là một Promise (lời hứa sẽ có giá trị sau), nên luôn cần `await`.

## Cú pháp

```ts
const result = await page.evaluate(() => biểuThứcTrongTrìnhDuyệt);

// truyền một giá trị từ Node sang (chỉ MỘT tham số — muốn nhiều thì gói vào object)
const result = await page.evaluate((arg) => làmGìĐóVới(arg), giáTrịTừNode);
const result = await page.evaluate(({ a, b }) => a + b, { a: 1, b: 2 });
```

- `fn` thường là một [arrow function](#/syntax/arrow-function). Nó có thể là `async` — Playwright sẽ chờ.
- Giá trị trả về phải **chuyển được thành JSON** (chuỗi, số, boolean, mảng, object thường, `null`). Một phần tử DOM hay một hàm thì không mang về được.

## Ví dụ

### 1. Đọc tiêu đề tab: đọc trong trình duyệt, so sánh trong Node

```ts
await page.goto('/');
const title = await page.evaluate(() => document.title);   // runs in the browser
expect(title).toBe('Mini Ops — Live feed');                 // runs in Node
```

### 2. Truyền tham số vào

```ts
async function readSession(page: Page, key: string): Promise<string | null> {
  // `key` lives in Node; it travels into the browser as `name`
  return page.evaluate((name) => sessionStorage.getItem(name), key);
}
const token = await readSession(page, 'mini-ops.token');
```

### 3. Đọc một object cấu hình mà app gắn lên window

```ts
declare global {
  interface Window { APP_CONFIG?: { user: string; apiBase: string } }
}
const config = await page.evaluate(() => window.APP_CONFIG);
expect(config?.user).toBe('learner');
```

`declare global` chỉ để TypeScript biết `window.APP_CONFIG` tồn tại; nó không chạy gì cả. Nếu app chưa khởi động xong, `APP_CONFIG` có thể chưa có — hãy chờ bằng [page.waitForFunction](#/syntax/pw-wait-for-function) trước.

### 4. Hiểu "chỉ giá trị JSON mới về được" — thử ngay

Kết quả được **sao chép** (copy) từ trình duyệt về Node dưới dạng dữ liệu. Dữ liệu thuần (chuỗi, số, mảng, object, cả `Date`) qua được; hàm và phần tử DOM thì không. Một phép thử gần đúng là `JSON.stringify` rồi `JSON.parse`:

```ts try
const fromBrowser = {
  title: 'Live feed',
  count: 12,
  stages: ['In Transit', 'Delivered'],
  onClick: () => 1,         // a function: cannot travel, it is dropped
};
const arrived = JSON.parse(JSON.stringify(fromBrowser));
console.log(arrived);
console.log('onClick' in arrived);  // false
```

Cũng vì là **bản sao**, sửa object nhận được trong Node không làm thay đổi gì trong trang.

## Lỗi hay gặp

- **Dùng biến của test bên trong `fn`**:
  ```ts
  const key = 'mini-ops.token';
  await page.evaluate(() => sessionStorage.getItem(key));   // ✘ ReferenceError: key is not defined
  await page.evaluate((k) => sessionStorage.getItem(k), key); // ✔ pass it as arg
  ```
  Hàm được gửi đi dưới dạng văn bản; nó **không mang theo** biến xung quanh.
- **Dùng `expect` hay `page` bên trong `fn`**: trong trình duyệt không có chúng. Hãy trả giá trị về rồi mới `expect` ở ngoài.
- **Truyền hai tham số**: `page.evaluate(fn, a, b)` — tham số thứ ba là thứ khác, `b` bị bỏ qua. Gói lại: `page.evaluate(({ a, b }) => …, { a, b })`.
- **Trả về phần tử DOM**: `page.evaluate(() => document.querySelector('h1'))` không cho bạn phần tử dùng được. Dùng locator, hoặc trả về đúng thứ cần (`?.textContent`).
- **Quên `await`**: `const t = page.evaluate(...)` là một Promise chứ chưa phải chuỗi.
- **Dùng evaluate để click/điền form**: `el.click()` trong trình duyệt bỏ qua toàn bộ việc chờ và kiểm tra của Playwright. Thao tác như người dùng thì dùng [click](#/syntax/pw-click) / [fill](#/syntax/pw-fill).
