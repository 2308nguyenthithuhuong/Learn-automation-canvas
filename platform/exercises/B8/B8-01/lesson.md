# B8-01 — `page.evaluate`: code chạy trong trình duyệt

Một file test Playwright chạy ở **hai nơi** (hai **runtime** — môi trường chạy code):

| | Node (file test của bạn) | Trình duyệt (trang web) |
|---|---|---|
| Chạy gì | `test(...)`, `expect`, biến bạn khai báo | JavaScript của trang |
| Có gì | `process`, `console.log` ra terminal, biến của test | `window`, `document`, `sessionStorage`, `getComputedStyle` |

Thường bạn chỉ "điều khiển từ xa" trang qua locator. Nhưng đôi khi cần **chạy một đoạn code ngay trong trang**: đọc `document.title`, đọc `sessionStorage`, đọc style. Lệnh cho việc đó là [B] `page.evaluate(fn)`.

```ts
const title = await page.evaluate(() => document.title);   // runs in the browser
console.log(title);                                        // back in Node
```

Playwright lấy **mã nguồn** của `fn`, gửi sang trình duyệt, chạy ở đó, rồi gửi **kết quả** về Node (kết quả phải là dữ liệu đơn giản: chuỗi, số, object, mảng…).

## Bẫy: biến Node không sang được trình duyệt

```ts
const expectedTitle = 'Mini Ops — Live feed';
await page.evaluate(() => document.title === expectedTitle);   // ReferenceError!
```

TypeScript không báo lỗi (về cú pháp, hàm "nhìn thấy" biến bên ngoài). Nhưng khi chạy, hàm sống trong trang, và trong trang **không có** `expectedTitle`. Log sẽ là:

```
Error: page.evaluate: ReferenceError: expectedTitle is not defined
```

Cách sửa đơn giản nhất: **đọc** dữ liệu trong trình duyệt, **so sánh** ở Node. (Bài sau học cách truyền tham số vào `evaluate`.)

## Đề bài

Trang **Live feed** đã mở sẵn bằng `page.goto('/')`.

1. Chạy code có sẵn, đọc lỗi `ReferenceError`.
2. Sửa: lấy tiêu đề bằng `page.evaluate(() => document.title)` vào biến `title`.
3. In ra `` console.log(`title: ${title}`) ``.
4. Kiểm tra ở Node: `expect(title).toBe(expectedTitle)`.

## Kiểm tra ẩn

- Luật: có `page.evaluate(() => document.title)`; không dùng `page.title()`; hàm trong `evaluate` không dùng `expectedTitle`.
- Output của test có dòng `title: Mini Ops — Live feed`.
