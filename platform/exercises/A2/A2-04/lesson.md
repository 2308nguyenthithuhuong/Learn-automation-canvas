# A2-04 — Mảng, `.length` và `push`

Một **mảng** (array) là một danh sách có thứ tự. Trong test, bộ lọc của một màn hình thường được mô tả bằng một mảng các rule: test lần lượt áp dụng từng rule để thu hẹp bảng về đúng dòng cần.

- [A] `[a, b, c]` — tạo mảng. Kiểu `FilterRule[]` nghĩa là "mảng các `FilterRule`".
- [A] `list[i]` — đọc phần tử thứ `i`. **Chỉ số bắt đầu từ 0**: phần tử đầu là `list[0]`.
- [A] `list.length` — số phần tử. Phần tử cuối là `list[list.length - 1]`.
- [A] `list.push(x)` — thêm `x` vào cuối mảng (mảng bị sửa tại chỗ). `push` trả về độ dài mới.

```ts
const stages: string[] = ['Created', 'In Transit'];
stages.length;          // 2
stages.push('On Stock');
stages.length;          // 3
stages[0];              // 'Created'
stages[stages.length - 1];   // 'On Stock'
stages[5];              // undefined — không có phần tử đó, không báo lỗi!
```

Kiểu `[FilterRule, FilterRule]` (có ngoặc vuông chứa hai kiểu) là một **tuple**: một mảng có đúng 2 phần tử. Bạn trả về nó bằng `return [a, b];`.

## Đề bài

Trong `work.ts`:

1. Tạo mảng `rules` gồm đúng 3 rule theo thứ tự:

   | property | operator | value |
   |---|---|---|
   | `'Stage'` | `'Is'` | `'In Transit'` |
   | `'Plant'` | `'Is'` | `'P100'` |
   | `'Order Number'` | `'Contains'` | `'4500'` |

2. `addRule(list, rule)` thêm `rule` vào cuối `list` bằng `push` và trả về số rule sau khi thêm.
3. `firstAndLast(list)` trả về `[rule đầu tiên, rule cuối cùng]` (mảng có 1 phần tử thì cả hai là phần tử đó). Đọc bằng chỉ số.

## Kiểm tra ẩn

- `addRule` sửa đúng mảng được truyền vào; gọi hai lần liên tiếp trả về số tăng dần.
- `firstAndLast` với mảng 1, 2 và 5 phần tử khác ví dụ.
- Có `.push(` và `.length`; không dùng `.at`, `.slice`, `.pop`.
