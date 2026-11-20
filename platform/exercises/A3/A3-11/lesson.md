# A3-11 — Tổng hợp: đọc details panel và danh sách alert

Bài tổng kết module A3. Bạn dùng lại: [A] `map` / `filter` / `some` / `every`, [A] destructuring, spread và rest, [A] `?.` / `??`, [A] `Object.fromEntries`, [A] `Map` / `Set`, [A] closure, [A] regex.

## Bối cảnh

Một test mở details panel của một đơn hàng rồi "dump" toàn bộ nội dung ra thành các cặp `[label, value]`. Chữ đọc từ giao diện rất bẩn:

```ts
[
  ['  Order Number: ', 'RUN7Q1SOTST'],
  ['Stage', '  In Transit '],
  ['Planned\n  Delivery   Date', '2026-03-07'],
  ['', '(empty row)'],
]
```

Test cũng đọc danh sách alert của đơn. Cùng một code có thể hiện hai lần (ví dụ một lần ở mức Medium, sau khi leo thang lại hiện thêm ở mức High).

Một lệnh mới nhỏ: [A] `list.sort((a, b) => số)` sắp xếp mảng **tại chỗ**: hàm so sánh trả số âm nếu `a` đứng trước, dương nếu `b` đứng trước, `0` nếu ngang nhau. Muốn không đụng mảng gốc thì sắp xếp một bản sao: `[...list].sort(...)`. So sánh hai chuỗi: `a.code.localeCompare(b.code)`.

```ts
const RANK = { High: 3, Medium: 2, Low: 1 };
[...alerts].sort((a, b) => RANK[b.severity] - RANK[a.severity]);   // High trước
```

## Đề bài

Trong `work.ts`:

1. `toRecord(pairs)` — các cặp → object, với:
   - nhãn: `trim`, gộp mọi cụm khoảng trắng thành một dấu cách, bỏ dấu `:` ở cuối (nếu có);
   - giá trị: `trim`;
   - cặp có nhãn rỗng (sau khi làm sạch) bị bỏ qua;
   - nhãn trùng: cặp sau thắng.

   Với ví dụ trên: `{ 'Order Number': 'RUN7Q1SOTST', Stage: 'In Transit', 'Planned Delivery Date': '2026-03-07' }`.

2. `has(...codes)` — trả về predicate nhận `alerts`, `true` khi mỗi code đều có alert (như A3-10).

3. `describeAlerts(alerts)` — một dòng mô tả để in vào log / so sánh:
   - mỗi code xuất hiện **một lần**, với severity **cao nhất** của code đó;
   - sắp xếp: severity cao trước (`High`, `Medium`, `Low`); cùng severity thì theo code tăng dần (A→Z);
   - mỗi alert viết `CODE (Severity)`, nối bằng `', '`;
   - không có alert → `'No alerts'`;
   - không sửa mảng `alerts`.

   Ví dụ: `'LATE (High), PEND-CONF (Medium), DUE-SOON (Low)'`.

Đây là bài **T** (tổng hợp): phải pass **2 lần liên tiếp** mới tính là xong.

## Kiểm tra ẩn

- Dump khác với nhãn có tab, xuống dòng, dấu `:` cuối, nhãn trùng, nhãn rỗng, giá trị rỗng.
- Danh sách alert có code lặp ở hai mức severity, nhiều alert cùng mức, danh sách rỗng; mảng gốc không bị sắp xếp lại.
- Có `Object.fromEntries`, `has(...codes`, `.sort(`; không dùng `==`, `var`.
