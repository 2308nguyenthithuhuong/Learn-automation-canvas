# A1-06 — Tổng hợp: mã đơn hàng test theo quy ước

Bài tổng kết module A1. Không có lệnh mới — bạn ghép lại mọi thứ đã học: [A] `const`/`let`, [A] template literal, [A] `===` và `&&`/`||`, [A] `if / else`, toán tử ba ngôi và [A] `throw new Error`.

## Quy ước

Mọi dữ liệu test tạo ra trong một lượt chạy đều mang một mã chung để tìm lại và dọn dẹp. Mã một đơn hàng test là:

```
<run><index><suffix>TST
```

| type | suffix |
|---|---|
| `'sales'` | `SO` |
| `'purchase'` | `PO` |
| `'process'` | `PR` |
| `'transfer'` (stock transfer) | `ST` |

Ví dụ: `orderNumber('RUN7Q', 1, 'sales')` → `'RUN7Q1SOTST'`, `orderNumber('RUN7Q', 4, 'transfer')` → `'RUN7Q4STTST'`.

## Đề bài

Viết `orderNumber(run, index, type)` trong `work.ts`:

1. Trả về mã theo quy ước trên.
2. Báo lỗi (`throw new Error`) khi:
   - `type` không phải một trong bốn loại trên (thông điệp chứa giá trị `type` sai);
   - `run` là chuỗi rỗng `''`;
   - `index` nhỏ hơn `1` (số thứ tự bắt đầu từ 1).

Gợi ý: kiểm tra đầu vào **trước**, rồi mới tính suffix và ghép chuỗi. Một hàm phụ cho suffix (như `orderSuffix` ở bài A1-05) giúp code dễ đọc hơn.

Đây là bài **T** (tổng hợp): phải pass **2 lần liên tiếp** mới tính là xong.

## Kiểm tra ẩn

- 12 trường hợp với mã lượt chạy, số thứ tự và loại đơn khác với ví dụ (viết cứng kết quả sẽ không qua).
- Loại đơn lạ (kể cả viết hoa như `'Sales'`), `run` rỗng, `index` bằng `0` hoặc âm đều phải báo lỗi.
- Dùng template literal và `throw new Error`; không dùng `==`, `!=`, `var`.
