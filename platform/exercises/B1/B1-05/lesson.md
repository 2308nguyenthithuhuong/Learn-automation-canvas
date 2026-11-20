# B1-05 — Gắn tag và chỉ chạy test `@smoke`

Một bộ test thật có thể có hàng trăm test, chạy mất cả giờ. Thường ta muốn chạy nhanh một **nhóm nhỏ** — ví dụ bộ **smoke test**: vài test quan trọng nhất, cho biết app "còn sống" sau mỗi lần deploy.

## Tag

[B] Một **tag** là một nhãn bắt đầu bằng `@`, gắn vào test qua tham số thứ hai:

```ts
test('the login page opens', { tag: '@smoke' }, async ({ page }) => { ... });
test('a report exports to Excel', { tag: ['@regression', '@slow'] }, async ({ page }) => { ... });
test('an untagged test', async ({ page }) => { ... });
```

## Chọn test khi chạy — các tuỳ chọn dòng lệnh (CLI)

| Lệnh | Tác dụng |
|---|---|
| [B] `npx playwright test --grep @smoke` | chỉ chạy test có tag (hoặc tên) khớp `@smoke` |
| `npx playwright test --grep-invert @slow` | chạy mọi test **trừ** những test khớp `@slow` |
| [B] `npx playwright test --headed` | hiện cửa sổ trình duyệt để bạn nhìn test chạy |
| [B] `npx playwright test --ui` | mở UI mode: chọn test, chạy lại, xem từng bước |

## Đề bài

Spec có 3 test. Platform chạy bài này với `--grep @smoke`, nên lúc đầu **không có test nào chạy**.

Gắn tag `@smoke` cho đúng hai test:

- `the home screen shows the welcome heading`
- `the navigation links to the dashboard`

Test thứ ba (`the welcome text describes the app`) **không** có tag, nên sẽ không chạy.

Thanh điều hướng của app là phần tử `app-main-navigation`, chứa các link Home / Dashboard / Filter / Grid.

## Kiểm tra ẩn

- Đúng 2 test đã chạy (và pass), đúng tên hai test ở trên.
- Tag được gắn bằng tuỳ chọn `{ tag: '@smoke' }`, không phải nhét vào tên test; không dùng `test.skip` / `test.only`.
