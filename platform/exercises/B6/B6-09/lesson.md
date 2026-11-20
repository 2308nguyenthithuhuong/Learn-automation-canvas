# B6-09 — Setup chạy trước: `describe.serial` (và project `dependencies`)

Nhiều test cần một việc **làm trước** chung: đăng nhập, tạo dữ liệu. Việc đó phải (1) chạy **trước**, và (2) nếu nó hỏng thì **đừng chạy** các test cần nó: chúng sẽ fail hàng loạt với lỗi khó hiểu, che mất lỗi thật.

## Trong một bộ test thật: project `setup` + `dependencies`

Trong `playwright.config.ts`, một **project** là một "cấu hình chạy" (trình duyệt nào, file nào, option nào). Bộ test thật thường có:

```ts
// playwright.config.ts (a real suite; this platform's config is not editable)
projects: [
  { name: 'setup', testMatch: /.*\.setup\.ts/ },
  { name: 'chromium', use: { ...devices['Desktop Chrome'] }, dependencies: ['setup'] },
],
```

- [B] `dependencies: ['setup']`: trước khi chạy project `chromium`, Playwright chạy project `setup`. Setup fail thì test của `chromium` không chạy.
- File `login.setup.ts` thường đăng nhập một lần và lưu session ra file (B7).

## Trên nền tảng này: `test.describe.serial`

Ở đây bạn chỉ sửa được file spec, không sửa được config. Nên ta dùng công cụ cho **cùng hai tính chất** trong phạm vi một file:

- [B] `test.describe.serial(title, fn)`: các test bên trong chạy **đúng thứ tự viết**, và nếu một test fail thì các test **sau nó** bị bỏ qua.
- Đặt test setup **đầu tiên** trong nhóm. Nó ghi kết quả vào một biến khai báo trong `describe`, các test sau đọc biến đó.

```ts
test.describe.serial('orders created once', () => {
  let orderId = '';
  test('setup: create the order', async ({ page }) => { orderId = '...'; });
  test('the order is listed', async ({ page }) => { /* uses orderId */ });
});
```

Khác biệt cần nhớ: `serial` chỉ có tác dụng trong một file, còn project setup phục vụ **mọi** file của bộ test.

## Đề bài

Starter đặt test setup ở **cuối** file: hai test đầu chạy khi `note` còn rỗng và fail với thông điệp `the setup step has not run yet`.

1. Gom cả ba test vào `test.describe.serial('notes prepared by a setup step', ...)`. Biến `note` khai báo bên trong describe.
2. Đặt test `setup: add the shared note` lên **đầu**.
3. Trả lời quiz về `projects` / `dependencies`.

## Kiểm tra ẩn

- Cả 3 test chạy và pass.
- App ghi nhận ghi chú được tạo đúng một lần.
