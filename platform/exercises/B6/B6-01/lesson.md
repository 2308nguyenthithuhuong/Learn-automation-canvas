# B6-01 — `test.describe` và tag: chỉ chạy nhóm @smoke

Một bộ test thật có hàng trăm test. Không ai chạy hết mỗi lần sửa một dòng: ta chạy một **nhóm** nhỏ, ví dụ nhóm "smoke" (kiểm tra nhanh xem app còn sống không). Playwright chọn nhóm bằng **tag** (nhãn).

## Khái niệm

- [B] `test.describe(title, fn)` gom nhiều test thành một nhóm. Tiêu đề của nhóm được ghép vào trước tiêu đề test trong báo cáo: `noisy page › shows the orders table`.
- [B] **Tag** là một chuỗi bắt đầu bằng `@`, đặt ở tham số thứ hai (một object `{ tag }`), giữa tiêu đề và thân hàm. Gắn được cho cả `describe` lẫn từng `test`. Muốn nhiều tag thì dùng mảng: `{ tag: ['@smoke', '@fast'] }`.
- Tag **cộng dồn**: test nằm trong describe `@smoke` cũng mang `@smoke`.
- [B] `test.info().tags` cho biết tag của test đang chạy. Reporter (bộ phận ghi báo cáo) cũng đọc được tag. Trong các bộ test doanh nghiệp thật, người ta hay gắn mã test case vào tag (kiểu `@case:9001`) để reporter đẩy kết quả về đúng test case trên hệ thống quản lý test.
- [B] `npx playwright test --grep @smoke` chỉ chạy test có tiêu đề hoặc tag khớp regex `@smoke`. `--grep-invert` thì ngược lại.

```ts
test.describe('login', { tag: '@smoke' }, () => {
  test('shows the form', async ({ page }) => { /* ... */ });
  test('rejects a wrong password', { tag: '@case:1234' }, async ({ page }) => { /* ... */ });
});
```

## Đề bài

Bài này được chạy với bộ lọc `--grep @smoke` (nền tảng tự thêm, giống như bạn gõ trên terminal).

1. Gom hai test `shows the orders table` và `opens the first order` vào `test.describe('noisy page', { tag: '@smoke' }, () => { ... })`.
2. Gắn thêm tag `'@case:9001'` cho riêng test `opens the first order`.
3. Để test `runs the full daily report` (tag `@regression`) nằm **ngoài** describe: nó không được chạy.

Với starter, chưa test nào có `@smoke` nên bộ lọc không chọn được test nào ("No tests found").

## Kiểm tra ẩn

- Đúng 2 test chạy, đúng 2 tiêu đề trên; test `@regression` bị loại.
- Dòng `tags: …` mà test in ra có cả `@smoke` và `@case:9001`.
