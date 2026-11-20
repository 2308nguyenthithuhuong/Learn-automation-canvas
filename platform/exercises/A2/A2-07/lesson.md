# A2-07 — Tổng hợp: mô tả bộ lọc bằng chữ

Bài tổng kết module A2. Bạn dùng lại: [A] hàm (`function` hoặc `=>`) và `return`, [A] object và dấu chấm, [A] mảng, `.length`, `push`, [A] vòng lặp `for…of` / `for`.

## Bối cảnh

Khi một test áp dụng bộ lọc lên bảng rồi fail, log cần nói rõ **bộ lọc nào** đã được áp dụng. Vì vậy trong các bộ test doanh nghiệp thật thường có một hàm nhỏ biến mảng rule thành một câu dễ đọc, ví dụ:

```
Material Number Contains 1020 AND Stage Is any of In Transit, On Stock
```

Một rule có `value` **không bắt buộc** (dấu `?` trong `value?:`), vì có những operator không cần giá trị (`Is empty`). Giá trị có thể là chuỗi, số, hoặc một **mảng chuỗi** (chọn nhiều giá trị).

Hai lệnh mới nhỏ:

- [A] `Array.isArray(x)` — `true` nếu `x` là mảng.
- [A] `list.join(', ')` — nối các phần tử của mảng thành một chuỗi, ngăn cách bằng `', '`: `['A', 'B'].join(', ')` → `'A, B'`.

## Đề bài

Trong `work.ts`:

1. `describeFilterRule(rule)` trả về `<property> <operator> <giá trị>`:

   | value | phần giá trị | ví dụ kết quả |
   |---|---|---|
   | chuỗi | chính chuỗi đó | `'Material Number Contains 1020'` |
   | số | số đó (kể cả `0`) | `'Quantity Is 0'` |
   | mảng | các phần tử nối bằng `', '` | `'Stage Is any of In Transit, On Stock'` |
   | không có, `''` hoặc mảng rỗng | **không có** phần giá trị và không có dấu cách thừa ở cuối | `'Comment Is empty'` |

2. `describeFilter(rules)` mô tả cả mảng: từng rule nối bằng `' AND '`, theo thứ tự. Mảng rỗng → `'No filter'`. Dùng vòng lặp.

Đây là bài **T** (tổng hợp): phải pass **2 lần liên tiếp** mới tính là xong.

## Kiểm tra ẩn

- 10 rule khác ví dụ: value là số `0`, mảng một phần tử, mảng rỗng, chuỗi rỗng, không có value.
- `describeFilter` với 1, 3 rule và mảng rỗng.
- Có `Array.isArray` và một vòng lặp `for`; không dùng `.map` / `.filter` / `.forEach`, `==`, `var`.
