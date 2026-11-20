# B8-02 — Truyền tham số vào `page.evaluate`

Ở B8-01 ta thấy hàm trong `evaluate` **không thấy biến Node**. Nhưng nhiều khi trình duyệt cần một giá trị từ test: tên khoá cần đọc, một id, một host… Cách đúng là [B] **tham số thứ hai** của `evaluate`:

```ts
const key = 'mini-ops.user';
const user = await page.evaluate((name) => sessionStorage.getItem(name), key);
//                               ^ browser-side parameter          ^ Node value, sent along
```

- `key` (Node) được **serialize** (chuyển thành dữ liệu thuần), gửi sang trang và trở thành `name` trong hàm.
- Chỉ một tham số: muốn nhiều giá trị thì gói vào object: `page.evaluate(({ a, b }) => ..., { a, b })`.
- Bên trong hàm vẫn **không** được nhắc tới `key`; chỉ dùng `name`.

## Bối cảnh: token nằm trong sessionStorage

Trang **Live feed** tự đăng nhập ngay khi mở (gọi API lấy token) rồi lưu vào **sessionStorage** (kho dữ liệu của tab trình duyệt, mất khi đóng tab):

| Khoá | Giá trị |
|---|---|
| `mini-ops.token` | `tok_...` (bearer token) |
| `mini-ops.user` | `learner` |

Việc đăng nhập diễn ra **sau** khi trang hiển thị, nên phải chờ dòng `Signed in as learner` trước khi đọc — "đã render" chưa có nghĩa là "đã đăng nhập".

## Đề bài

1. Viết thân hàm `readSession(page, key)`: chạy `sessionStorage.getItem(...)` trong trình duyệt, truyền `key` làm tham số của `evaluate`.
2. Test (đã viết sẵn) chờ `Signed in as learner`, đọc hai khoá và kiểm tra:
   - token khớp `/^tok_\w+$/`
   - user là `learner`

## Kiểm tra ẩn

- Luật: hàm trong `evaluate` nhận một tham số; dùng `sessionStorage.getItem(`; không viết cứng tên khoá trong `getItem('...')`; không gọi `getItem(key)` (biến Node) trong trình duyệt.
