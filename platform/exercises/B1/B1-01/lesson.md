# B1-01 — Chạy spec mẫu và đọc kết quả

Chào mừng tới phần Playwright! **Playwright** là công cụ điều khiển trình duyệt thật (Chromium, Firefox, WebKit) bằng code, để kiểm thử một ứng dụng web giống hệt cách người dùng thao tác.

## Cấu trúc project

```
practice-kit/
├── playwright.config.ts    cấu hình chung: baseURL, timeout, screenshot, trace…
├── kit/
│   ├── fixtures.ts         bản `test` của project  (import từ '@fixtures')
│   ├── env.ts              thông tin môi trường    (import từ '@env')
│   └── utils/              hàm tiện ích dùng chung (import từ '@utils/...')
└── <các file *.spec.ts>    mỗi file là một spec, chứa một hay nhiều test
```

- **Spec** = một file test, tên kết thúc bằng `.spec.ts`.
- [B] `playwright.config.ts` — nơi khai báo những gì mọi test dùng chung. Quan trọng nhất là `use.baseURL`: địa chỉ của app, để spec chỉ cần viết đường dẫn tương đối như `'/'`.
- [C] `import { test, expect } from '@fixtures'` — trong project này, `test` được lấy từ `kit/fixtures.ts`, một bản mở rộng của `test` gốc.

## Chạy test

Trên máy của bạn, lệnh chạy là [B] `npx playwright test` (hoặc script tương đương trong `package.json`, ví dụ `pnpm test`). Ở platform này, nút **Chạy** làm việc đó cho bạn và hiển thị báo cáo: test nào pass/fail, mất bao lâu, có ảnh chụp hay trace nào đính kèm.

Spec mẫu:

```ts
import { expect, test } from '@fixtures';

test('the home screen welcomes the user', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Welcome to Mini Ops' })).toBeVisible();
});
```

- `test('tên', async ({ page }) => { ... })` khai báo một test. `page` là một tab trình duyệt mới, Playwright tạo sẵn cho mỗi test.
- `await` — chờ lệnh làm xong rồi mới sang lệnh sau (module A4 sẽ giải thích kỹ). Mọi lệnh Playwright đều cần `await`.

## Đề bài

1. Bấm **Chạy** với spec có sẵn (không cần sửa gì).
2. Đọc báo cáo: tên test, trạng thái, thời gian chạy, các file đính kèm.
3. Trả lời các câu hỏi bên dưới.

## Kiểm tra ẩn

- Đúng 1 test tên `the home screen welcomes the user` đã chạy và pass.
- Câu hỏi về `baseURL`, ảnh chụp khi fail, và vì sao import từ `@fixtures`.
