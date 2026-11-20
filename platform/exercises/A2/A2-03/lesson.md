# A2-03 — Object literal, truy cập bằng `.` và `[]`

Một **object** gom nhiều giá trị có tên vào một chỗ. Mỗi cặp `tên: giá_trị` gọi là một **property** (thuộc tính). Trong test tự động, object có mặt khắp nơi: một rule bộ lọc, dữ liệu một đơn hàng, các tuỳ chọn của một lệnh…

[A] **Object literal** — viết object trực tiếp bằng `{ }`:

```ts
type FilterRule = { property: string; operator: string; value: string };

const rule: FilterRule = { property: 'Stage', operator: 'Is', value: 'In Transit' };
```

`type FilterRule = ...` mô tả **hình dạng** của object: phải có đủ ba property, đều là `string`. Thiếu một cái hoặc viết sai tên, TypeScript báo lỗi trước khi test chạy.

Hai cách đọc / ghi một property:

- [A] **dấu chấm** `rule.value` — khi bạn biết tên property lúc viết code.
- [A] **ngoặc vuông** `rule['value']` hoặc `rule[key]` — khi tên property nằm trong một biến, chỉ biết lúc chạy.

```ts
rule.operator;              // 'Is'
rule['property'];           // 'Stage'

const key = 'value';
rule[key];                  // 'In Transit'

rule.value = 'Delivered';   // ghi: object bị sửa tại chỗ
```

`key: keyof FilterRule` nghĩa là `key` chỉ được là một trong các tên property của `FilterRule` (`'property' | 'operator' | 'value'`). Nhờ vậy `rule[key]` luôn hợp lệ.

Chú ý: `const rule = {...}` chỉ cấm **gán lại** `rule`; các property bên trong vẫn sửa được.

## Đề bài

Trong `work.ts`:

1. Tạo `rule` bằng object literal: property `'Order Number'`, operator `'Contains'`, value `'4500'`.
2. `fieldOf(rule, key)` trả về giá trị của property có tên `key`, dùng `rule[key]`.
3. `setValue(rule, value)` đổi `value` của rule bằng dấu chấm và trả về chính rule đó.

## Kiểm tra ẩn

- `fieldOf` với các rule và tên property khác ví dụ.
- `setValue` sửa đúng object được truyền vào (không tạo object mới) và không đụng tới `property`, `operator`.
- Phải dùng `rule[key]`, không được viết chuỗi `if (key === ...)`.
