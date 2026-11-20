# C6-02 — `publishMessages`: "succeeded" chưa phải "đã có trong app"

Trong các bộ test doanh nghiệp thật, đơn hàng không được tạo bằng cách bấm nút trên giao diện. Chúng đến từ **message** do hệ thống khác gửi vào một hàng đợi (message broker). Một dịch vụ phía sau đọc message, **làm giàu dữ liệu** (enrichment: tính giai đoạn, cảnh báo, liên kết…) rồi mới ghi đơn vào chỗ giao diện đọc. Việc này mất **vài giây tới vài chục giây**.

Mini Ops mô phỏng đúng như vậy. [C] `publishMessages(pairs)` (trong `@utils/seed`) gửi từng nhóm message, đọc log của lần publish để chắc chắn message **thật sự được ghi**, và trả về danh sách `runId`:

```ts
import { publishMessages } from '@utils/seed';
import { salesOrder, salesOrders } from '@utils/payloads';

const runIds = await publishMessages([salesOrders(salesOrder({ salesOrderNumber: so }))]);
```

Hàm trả về **ngay**. Lúc đó đơn **chưa** tồn tại trong app. Chỉ sau khi enrichment chạy xong, app mới biết tới nó.

## Hỏi app xem đơn đã có chưa

[C] `apiGet(page, path)` gọi API của app với bearer token của trang đã đăng nhập. Đơn bán hàng số `X` có địa chỉ `ops/orders/so-X`:

- `404` — app chưa có đơn đó (hoặc chưa xử lý xong);
- `200` — đơn đã sẵn sàng.

```ts
const response = await apiGet(page, `ops/orders/so-${so}`);
response.status();   // 404 hoặc 200
```

Để **chờ** một điều kiện, dùng [B] `expect.poll(fn, { timeout, message }).toBe(...)`: Playwright gọi lại `fn` cho tới khi kết quả khớp hoặc hết thời gian.

## Đề bài

1. Mở app đã đăng nhập (`openAuthenticatedApp`).
2. Publish **một** sales order có số `${runStamp('c6-02')}1SOTST` (đã viết sẵn).
3. **Ngay sau** khi publish, kiểm tra `apiGet` trả về **404** — bằng chứng "succeeded ≠ đã có trong app". Ghi message lỗi nêu rõ nguyên nhân.
4. Chờ bằng `expect.poll` (timeout 30 s) cho tới khi `apiGet` trả về **200**.

Starter đang kiểm tra 200 ngay sau publish — chạy thử để thấy nó sai thế nào trước khi sửa.

## Kiểm tra ẩn

- Server ghi nhận **đúng một** lần publish vào `sales-orders`, chứa một message, và message được produce.
- Luật: có `publishMessages`, có kiểm tra `404`, chờ bằng `expect.poll`/`toPass`, không `waitForTimeout`.
