# B3-01 — `click()`: sang bước mật khẩu

Module B3 luyện các **thao tác người dùng**: bấm, gõ, tick, phím, chuột phải… Ta bắt đầu với trang đăng nhập **hai bước** của Mini Ops — kiểu đăng nhập rất hay gặp ở các hệ thống doanh nghiệp:

1. nhập **username** → bấm **"Next"**;
2. trang đổi sang ô **password** → bấm **"Login"**.

Tài khoản luyện tập: `learner` / `practice@123`.

## Khái niệm

[B] `locator.click()` bấm vào phần tử. Trước khi bấm, Playwright tự **chờ** (auto-wait, tối đa 5 giây ở project này) cho tới khi phần tử:

- tồn tại và là **duy nhất** (strict mode),
- **hiển thị**, **đứng yên** (không còn chạy hiệu ứng), **bật** (không `disabled`),
- và **nhận được cú bấm** (không bị phần tử khác che).

```ts
await page.getByRole('button', { name: 'Continue' }).click();
await expect(page.getByRole('heading', { name: 'Step 2' })).toBeVisible();
```

Vì có auto-wait, bạn **không** cần `waitForTimeout` trước khi bấm.

## Đề bài

Code đã điền username, rồi điền password và nhấn Login. Nhưng còn **thiếu một bước**: bấm **"Next"** giữa hai bước — vì thế ô `#passwordInput` không bao giờ xuất hiện và test fail sau 5 giây.

1. Chạy thử, đọc log: lệnh nào chờ hết thời gian, chờ phần tử nào?
2. Thêm cú bấm nút **"Next"** (`getByRole('button', { name: 'Next' })`) ở chỗ `TODO`.

## Kiểm tra ẩn

- Luật: có `.click(`; không submit bằng Enter.
- App ghi nhận `learner` đăng nhập thành công.
