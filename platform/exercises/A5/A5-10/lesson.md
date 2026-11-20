# A5-10 — Tổng hợp: module alerts mini

Bài tổng kết module A5. Bạn viết một module nhỏ đúng kiểu các bộ test thật hay có: một nơi duy nhất biết mọi **alert** (cảnh báo gắn trên đơn hàng), và một hàm kiểm tra dùng lại được ở mọi spec. Ôn lại: [A] `as const`, `keyof typeof`, `interface`, union, `import`.

Mới một chút: [B] **`expect`** của Playwright dùng được ngay trong code thường (không chỉ trong `test`). Tham số thứ hai là **thông điệp** hiện ở đầu báo cáo khi kiểm tra thất bại:

```ts
import { expect } from '@playwright/test';

expect(found, `SO-1001: alert PENDING is missing`).toBeDefined();
expect(found.level, `SO-1001: alert PENDING has the wrong level`).toBe('Medium');
```

Khi kiểm tra hỏng, báo cáo sẽ bắt đầu bằng `SO-1001: alert PENDING has the wrong level` rồi mới tới `Expected: "Medium"`, `Received: "Low"`. Người đọc biết ngay **đơn nào, alert nào, sai chỗ nào** mà không phải mở code.

## Catalogue

| Mã | Level | Câu chữ (text) |
|---|---|---|
| `LATE` | `High` | `Order is blocked for delivery` |
| `PENDING` | `Medium` | `Requested date is in the past` |
| `DUESOON` | `Medium` | `Quantity differs from the confirmation` |
| `OVERDUE` | `Low` | `Order has no responsible` |
| `NOSUPPLY` | `High` | `Order is not linked to a purchase order` |

## Đề bài

Trong `work.ts`:

1. `ALERT` — catalogue trên, `as const`.
2. `type AlertCode = keyof typeof ALERT`; `type AlertLevel` suy ra từ `ALERT`.
3. `interface RowAlert { code: string; level: string; message: string }` — một alert **đọc từ giao diện** (nên các trường là `string` thường: giao diện có thể hiện bất cứ gì).
4. `expectAlert(alerts, code, order)` — kiểm tra trong `alerts` có alert `code`, với đúng level và đúng câu chữ của catalogue. Ba lần `expect`, mỗi lần một thông điệp chứa **mã đơn**, **mã alert** và từ khóa chỗ sai: `missing`, `level`, `wording`. Thông điệp của `missing` nên liệt kê các mã đang có, để dễ đoán vì sao.
5. `expectNoAlert(alerts, code, order)` — kiểm tra **không có** alert `code`; thông điệp chứa mã đơn, mã alert và `should not`.

So sánh câu chữ chính xác, chỉ bỏ khoảng trắng thừa hai đầu.

Đây là bài **T** (tổng hợp): phải pass **2 lần liên tiếp** mới tính là xong.

## Kiểm tra ẩn

- 8 trường hợp: có đúng alert; thiếu alert; sai level; sai câu chữ; câu chữ có khoảng trắng thừa; nhiều alert cùng lúc; danh sách rỗng; `expectNoAlert` khi alert lại có mặt. Mỗi lần hỏng, thông điệp phải nêu đúng đơn hàng, mã alert và chỗ sai.
- Trình biên dịch phải từ chối mã alert không có trong catalogue, và `ALERT` phải là `readonly`.
