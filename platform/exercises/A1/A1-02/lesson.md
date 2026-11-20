# A1-02 — Kiểu dữ liệu cơ bản và `typeof`

Mỗi giá trị trong TypeScript có một **kiểu** (type). Các kiểu cơ bản bạn gặp suốt khi viết test:

| Giá trị ví dụ | Kiểu | Ý nghĩa |
|---|---|---|
| `'SO-10001'` | `string` | chuỗi ký tự, viết trong `'...'` |
| `12`, `3.5` | `number` | số (không phân biệt số nguyên hay số thực) |
| `true`, `false` | `boolean` | đúng / sai |
| `null` | `null` | "cố ý không có giá trị" — ai đó đã đặt nó là rỗng |
| `undefined` | `undefined` | "chưa có giá trị" — biến chưa được gán |
| `{ id: 1 }`, `[1, 2]` | `object` | object và mảng (array) |

[A] `typeof x` trả về **tên kiểu dưới dạng chuỗi**: `typeof 12` là `'number'`, `typeof 'a'` là `'string'`.

Có hai cái bẫy nổi tiếng:

```ts
typeof null;        // 'object'  ← không phải 'null'!
typeof [1, 2];      // 'object'  ← mảng cũng là 'object'

value === null;     // cách đúng để biết value có phải null
Array.isArray(value); // [A] cách đúng để biết value có phải mảng
```

## Đề bài

Trong `work.ts` đã có sẵn 6 giá trị (`orderId`, `quantity`, `isPrioritized`, `comment`, `deliveredAt`, `order`).

1. Điền vào object `guesses` kết quả **bạn đoán** `typeof` sẽ trả về cho từng giá trị (ví dụ `orderId: 'string'`). Tự đoán, đừng viết `typeof` trong `guesses`.
2. Viết hàm `kindOf(value)` trả về tên kiểu "dễ hiểu":
   - `'null'` nếu value là `null`,
   - `'array'` nếu value là mảng,
   - còn lại thì đúng như `typeof value`.

## Kiểm tra ẩn

- Mỗi giá trị trong `guesses` khớp với `typeof` thật (kể cả cái bẫy của `null`).
- `kindOf` được thử với dữ liệu khác hẳn dữ liệu trong test hiện ra: chuỗi rỗng, số 0, `false`, `undefined`, `null`, mảng rỗng, object rỗng.
