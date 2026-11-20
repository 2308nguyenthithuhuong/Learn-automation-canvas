# A1-04 — So sánh và toán tử logic

Một test thường phải quyết định: "dữ liệu này có dùng được không?". Câu trả lời là một `boolean` (`true`/`false`), tạo ra từ phép so sánh và toán tử logic.

**So sánh** — luôn dùng bản ba dấu:

- [A] `a === b` — bằng nhau (cùng kiểu và cùng giá trị).
- [A] `a !== b` — khác nhau.

Bản hai dấu `==` / `!=` tự đổi kiểu trước khi so (`0 == ''` là `true`!), nên không dùng.

**Logic**:

- [A] `a && b` — **và**: đúng khi cả hai đều đúng.
- [A] `a || b` — **hoặc**: đúng khi ít nhất một cái đúng.
- [A] `!a` — **phủ định**: đảo `true` thành `false` và ngược lại.

```ts
const stage = 'In Transit';
const isLate = true;

stage === 'In Transit';               // true
stage !== 'Delivered';                // true
stage === 'Delivered' || isLate;      // true  (một trong hai đúng là đủ)
stage !== 'Delivered' && !isLate;     // false (isLate là true nên !isLate là false)
```

Chú ý: so sánh chuỗi phân biệt hoa thường — `'delivered' === 'Delivered'` là `false`.

## Đề bài

Một test chỉ được phép chọn một đơn hàng để thao tác nếu đơn đó **chưa giao xong** và **chưa được ưu tiên** (prioritized) bởi ai khác.

Viết `isEligible(stage, isPrioritized)` trong `work.ts`, trả về `true` khi và chỉ khi:

- `stage` **khác** `'Delivered'` (đúng y chữ hoa thường như vậy), **và**
- `isPrioritized` là `false`.

## Kiểm tra ẩn

- 8 trường hợp khác nhau, gồm các stage khác (`'Created'`, `'On Stock'`…), cả hai giá trị của `isPrioritized`, và chuỗi `'delivered'` viết thường (vẫn được coi là khác `'Delivered'`).
- Chỉ dùng `===` / `!==`, không dùng `==` / `!=`.
