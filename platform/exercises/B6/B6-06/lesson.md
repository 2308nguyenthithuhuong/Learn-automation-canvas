# B6-06 — `base.extend`: tự viết fixture `problems`

Từ đầu khoá, bạn đã dùng `page`. `page` là một **fixture**: một thứ Playwright chuẩn bị sẵn cho test, rồi tự dọn khi test xong. Bạn tự tạo được fixture của riêng mình.

## Khái niệm

- [B] `base.extend<{ problems: Problems }>({ problems: async ({ page }, use) => { ... } })` tạo ra một `test` **mới**: giống `test` gốc, có thêm fixture `problems`.
  - Fixture nhận các fixture khác nó cần (ở đây là `page`).
  - Mọi thứ **trước** `await use(value)` chạy **trước** thân test (chuẩn bị).
  - `use(value)` giao `value` cho test; test chạy trong lúc này.
  - Mọi thứ **sau** `use` chạy khi test đã xong (dọn dẹp).
- Test nào khai báo `async ({ page, problems }) => …` thì nhận fixture đó. Test không khai báo thì fixture không được tạo.
- [B] Ba loại "phàn nàn" của một trang:
  - `page.on('console', msg => …)`: app tự ghi log; `msg.type() === 'error'` là `console.error`.
  - `page.on('pageerror', err => …)`: lỗi JavaScript **không ai bắt**, ví dụ hàm xử lý click ném lỗi.
  - `page.on('response', res => …)`: mọi response; `res.status() >= 400` là request hỏng.

```ts
const test = base.extend<{ clock: number }>({
  clock: async ({}, use) => {
    const started = Date.now();      // before the test
    await use(started);              // the test runs here
    console.log(`took ${Date.now() - started} ms`); // after the test
  },
});
```

Kit luyện tập (`@fixtures`) đã có sẵn fixture `problems` đúng như thế này. Bài này bạn tự xây lại nó từ `@playwright/test` để hiểu nó chạy ra sao.

## Đề bài

Trang **Noisy page** ở bài này ghi một `console.error` thật, gọi `GET /api/broken` (luôn trả 500), và nút **Trigger crash** ném một lỗi không ai bắt.

1. Trong fixture, đăng ký ba listener **trước** `await use(problems)` như các TODO.
2. Không sửa thân test: nó kiểm tra fixture bắt được cả ba loại lỗi.

Với starter, ba mảng đều rỗng nên `expect.poll` hết giờ.

## Kiểm tra ẩn

- Luật: có `.extend<`, ba `page.on(...)`, `await use(`; không import từ `@fixtures`.
- App ghi nhận nút Trigger crash đã được bấm.
