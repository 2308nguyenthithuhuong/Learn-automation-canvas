# C1-02 — `automatedOn`: spec này chạy ở môi trường nào?

Trong một bộ test doanh nghiệp, cùng một bộ spec có thể chạy trên nhiều **môi trường** (environment: dev, test, staging…). Mỗi môi trường có dữ liệu, tài khoản và cấu hình riêng. Một spec viết cho môi trường A mà chạy trên B thường fail theo kiểu rất khó đọc: không tìm thấy đơn hàng, sai role, timeout…

Framework giải quyết việc này bằng một dòng khai báo ở đầu file:

```ts
import { automatedOn, expect, test } from '@fixtures';

automatedOn('practice-test');   // [C] spec này chỉ được tự động hoá cho practice-test
```

- [C] `automatedOn(...environments)` đăng ký một `test.beforeAll`. Nếu biến môi trường `E2E_ENV` (đọc qua [C] `ENVIRONMENT` trong `@env`) không nằm trong danh sách thì nó **throw ngay**: `This spec is automated for staging only, but E2E_ENV=practice-test.`
- Gọi nó ở **cấp file**, bên ngoài mọi `test(...)`.
- Trên nền tảng luyện tập chỉ có **một** môi trường là `practice-test`.

App cũng tự báo nó đang chạy ở môi trường nào. Sau khi boot, app đặt `window.APP_CONFIG`, và helper [C] `readAppConfig(page)` (trong `@utils/app`) đọc nó ra:

```ts
const config = await readAppConfig(page);   // { apiBaseUrl: 'http://…/api/', environment: '…' }
```

## Đề bài

File này được chép từ một bộ test khác nên vẫn khai báo `automatedOn('staging', 'production')`.

1. Chạy thử và đọc thông điệp lỗi: lỗi nằm ở **beforeAll**, không phải trong test.
2. Sửa khai báo thành môi trường duy nhất của nền tảng: `practice-test`.
3. Trong test, sau khi mở app, đọc `readAppConfig(page)`, in ra log đúng dạng `app environment: <environment>`, rồi kiểm tra `environment` bằng `ENVIRONMENT`.

## Kiểm tra ẩn

- `automatedOn('practice-test')`, không còn `staging` / `production`.
- Log có dòng `app environment: practice-test`.
