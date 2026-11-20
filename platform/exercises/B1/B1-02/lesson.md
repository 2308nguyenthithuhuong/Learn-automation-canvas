# B1-02 — Test đầu tiên: mở app bằng đường dẫn tương đối

## Mở trang

[B] `page.goto(url)` — mở một địa chỉ trong tab trình duyệt và chờ trang tải xong.

Config của project đã khai báo `baseURL` (địa chỉ của app). Khi bạn viết một **đường dẫn tương đối** (relative path) — bắt đầu bằng `/` — Playwright tự ghép nó vào sau `baseURL`:

```ts
await page.goto('/');            // ✔ = <baseURL>/
await page.goto('/dashboard');   // ✔ = <baseURL>/dashboard
await page.goto('http://localhost:4401/');   // ✘ ghi cứng: chạy sang môi trường khác là hỏng
```

Trong các bộ test doanh nghiệp thật, cùng một spec chạy trên nhiều môi trường (dev, test, staging…). Chỉ config biết địa chỉ — spec thì không bao giờ ghi.

## Kiểm tra một điều trên trang

[B] `expect(locator).toBeVisible()` — kiểm tra một phần tử đang hiển thị. Đây là **web-first assertion**: nó tự chờ (mặc định tối đa 5 giây ở project này) cho tới khi phần tử xuất hiện.

Để tìm heading (tiêu đề `<h1>`…) theo chữ của nó:

```ts
const heading = page.getByRole('heading', { name: 'Some title' });
await expect(heading).toBeVisible();
```

(Module B2 sẽ dạy kỹ về locator; ở đây chỉ cần dòng trên.)

## Đề bài

Viết test `my first test opens the home screen` trong `exercise.spec.ts`:

1. Mở app bằng `page.goto` với đường dẫn tương đối `'/'`.
2. Kiểm tra heading `Welcome to Mini Ops` hiển thị.

Lưu ý: ngay sau khi mở, app còn "khởi động" (hiện chữ `Loading…`) chưa tới 1 giây. Web-first assertion tự chờ qua giai đoạn đó — bạn không cần làm gì thêm.

## Kiểm tra ẩn

- Đúng 1 test với tên trên đã chạy và pass.
- `page.goto` dùng đường dẫn tương đối; không có `http://`, `localhost` hay `127.0.0.1` trong spec.
- Có `await expect(...)` kiểm tra heading `Welcome to Mini Ops`.
