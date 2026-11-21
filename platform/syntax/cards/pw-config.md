---
id: pw-config
title: playwright.config.ts — cấu hình chung cho mọi test
cat: B
summary: File khai báo những gì mọi test dùng chung — baseURL, timeout, screenshot/trace, projects — để spec không phải lặp lại.
related: pw-timeouts, pw-test-use, pw-screenshot-trace, pw-cli, pw-storage-state, object-literal
---

## Là gì

`playwright.config.ts` là **file cấu hình** (configuration) của project. Khi bạn chạy `npx playwright test`, Playwright đọc file này đầu tiên để biết:

- spec nằm ở thư mục nào (`testDir`);
- app ở địa chỉ nào (`use.baseURL`) — nhờ đó spec chỉ cần viết `page.goto('/')`;
- mỗi test được chạy bao lâu (`timeout`), mỗi assertion chờ bao lâu (`expect.timeout`);
- có chụp ảnh / ghi trace khi fail không (`use.screenshot`, `use.trace`);
- chạy trên trình duyệt nào, theo thứ tự nào (`projects`, `dependencies`).

Nội dung file là một **object** (đối tượng: tập hợp các cặp `tên: giá trị`, xem [object-literal](#/syntax/object-literal)) truyền vào hàm `defineConfig`.

## Cú pháp

```ts
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',             // nơi tìm *.spec.ts
  timeout: 30_000,                // ngân sách cho MỖI test (ms)
  expect: { timeout: 5_000 },     // mỗi expect(...) web-first chờ tối đa bao lâu
  retries: 0,
  workers: 1,
  reporter: [['list'], ['json', { outputFile: 'report.json' }]],
  use: {                          // tuỳ chọn cho page/context/browser của mọi test
    baseURL: 'http://localhost:4401',
    viewport: { width: 1280, height: 720 },
    actionTimeout: 5_000,         // mỗi click/fill chờ tối đa
    navigationTimeout: 15_000,    // mỗi goto/waitForURL chờ tối đa
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
});
```

## Ví dụ: projects và dependencies

**Project** là một "bản chạy" với cấu hình riêng. Dùng `dependencies` để một project chạy **trước** project khác, ví dụ một project `setup` đăng nhập một lần và lưu session (xem [pw-storage-state](#/syntax/pw-storage-state)):

```ts
export default defineConfig({
  projects: [
    { name: 'setup', testMatch: /auth\.setup\.ts/ },
    {
      name: 'chromium',
      use: { storageState: '.auth/user.json' },  // mọi test bắt đầu đã đăng nhập
      dependencies: ['setup'],                    // setup chạy xong mới tới project này
    },
  ],
});
```

Nếu project `setup` fail, các project phụ thuộc nó bị bỏ qua (skipped), vì chạy tiếp cũng vô nghĩa.

## Thứ tự ưu tiên

Một tuỳ chọn có thể đặt ở nhiều nơi. Nơi **gần test hơn thắng**:

| Nơi đặt | Phạm vi |
|---|---|
| `use` trong config | mọi test |
| `use` trong một project | test của project đó |
| `test.use({...})` trong file / describe | test trong file / nhóm đó (xem [pw-test-use](#/syntax/pw-test-use)) |
| tham số của lệnh, vd `click({ timeout })` | chỉ lệnh đó |

```ts try
// Minh hoạ "gần hơn thắng" bằng spread object
const config = { actionTimeout: 5000, trace: 'retain-on-failure' };
const project = { trace: 'on-first-retry' };
const fileUse = { trace: 'on' };
console.log({ ...config, ...project, ...fileUse }); // trace: 'on' thắng
```

## Lỗi hay gặp

- **Viết `page.goto('http://localhost:4401/')` khắp nơi** thay vì đặt `baseURL` một lần. Khi đổi môi trường bạn phải sửa hàng chục file.
- **Đặt `actionTimeout` trong `expect`** hoặc `expect.timeout` trong `use`: sai chỗ, Playwright lặng lẽ bỏ qua. `actionTimeout`/`navigationTimeout` nằm trong `use`; `timeout` của assertion nằm trong `expect: { timeout }`.
- **Tăng `timeout` thật lớn để test "hết fail"**: test fail sẽ mất rất lâu mới báo, và nguyên nhân thật vẫn còn đó.
- **Quên rằng `trace: 'on'` làm chạy chậm và tốn dung lượng**: thông thường dùng `'retain-on-failure'`.
