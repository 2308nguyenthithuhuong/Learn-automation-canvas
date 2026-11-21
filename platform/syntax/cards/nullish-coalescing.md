---
id: nullish-coalescing
title: a ?? b — giá trị dự phòng khi a là null/undefined
cat: A
summary: Cho ra a nếu a có giá trị; chỉ khi a là null hoặc undefined mới cho ra b. Khác ||, nó giữ nguyên 0, '' và false.
related: optional-chaining, null-undefined, logical-operators, default-parameter, ts-optional-property
---

## Là gì

Bạn thường cần **giá trị dự phòng** (fallback): "nếu dòng đơn chưa có số lượng đã xác nhận thì coi như `0`", "nếu không có timeout thì dùng `5000`". **`a ?? b`** (đọc là "a, hoặc nếu a trống thì b") trả về:

- `a` nếu `a` **không phải** `null`/`undefined`;
- `b` nếu `a` là `null` hoặc `undefined`.

Trước khi có `??`, người ta hay dùng `||`. Nhưng `||` coi **`0`, `''` và `false`** là "trống" và thay chúng đi, gây bug với số lượng `0` hoặc chuỗi rỗng hợp lệ. `??` chỉ thay đúng `null`/`undefined`.

## Cú pháp

```ts
const x = giáTrị ?? dựPhòng;
const y = a ?? b ?? c;          // lấy cái đầu tiên có giá trị
options.timeout ??= 5000;       // gán khi đang null/undefined
obj?.prop ?? dựPhòng            // kết hợp với ?.
```

## Ví dụ — sửa và bấm ▶ Thử ngay

`??` khác `||` thế nào:

```ts try
console.log(undefined ?? 'fallback');   // fallback
console.log(null ?? 'fallback');        // fallback
console.log(0 ?? 10);                   // 0       ← giữ nguyên
console.log(0 || 10);                   // 10      ← || thay mất số 0!
console.log('' ?? '(empty)');           // ''      ← giữ nguyên
console.log('' || '(empty)');           // (empty)
console.log(false ?? true);             // false
```

Thuộc tính optional: dòng chưa có `confirmed` coi như `0`:

```ts try
type OrderLine = { id: string; quantity: number; confirmed?: number };

function openQuantity(line: OrderLine): number {
  return line.quantity - (line.confirmed ?? 0);
}

console.log(openQuantity({ id: 'L1', quantity: 10, confirmed: 4 }));  // 6
console.log(openQuantity({ id: 'L2', quantity: 10 }));                // 10
console.log(openQuantity({ id: 'L3', quantity: 10, confirmed: 0 }));  // 10
```

Đọc biến môi trường hoặc cấu hình với giá trị mặc định:

```ts try
const config: { baseUrl?: string; retries?: number } = { retries: 0 };

const baseUrl = config.baseUrl ?? 'http://localhost:3000';
const retries = config.retries ?? 3;    // 0 được giữ, không bị thành 3
console.log(baseUrl, retries);

config.baseUrl ??= 'http://example.test';   // chỉ gán nếu đang trống
console.log(config.baseUrl);
```

## Lỗi hay gặp

- **Dùng `||` khi `0`/`''`/`false` là hợp lệ**: số lượng `0` biến thành giá trị mặc định. Dùng `??`.
- **Quên ngoặc khi tính toán**: `line.quantity - line.confirmed ?? 0` được hiểu là `(line.quantity - line.confirmed) ?? 0` → `NaN`. Viết `line.quantity - (line.confirmed ?? 0)`.
- **Trộn `??` với `||`/`&&` không có ngoặc**: lỗi cú pháp. Thêm ngoặc: `(a || b) ?? c`.
- **Mong `??` thay chuỗi rỗng**: không. Nếu muốn coi `''` là trống, dùng `||` có chủ đích, hoặc kiểm tra riêng.
- **Dùng `??` để che dữ liệu bắt buộc bị thiếu**: nếu giá trị *phải* có, hãy `throw` một lỗi rõ ràng thay vì đặt giá trị giả.
