---
id: ts-any-unknown
title: any (và vì sao tránh nó) / unknown — "kiểu gì cũng được"
cat: A
summary: any tắt mọi kiểm tra kiểu nên giấu bug; unknown cũng nhận mọi giá trị nhưng bắt bạn kiểm tra trước khi dùng — luôn chọn unknown.
related: ts-type-annotation, ts-type-guard, ts-narrowing, error-instanceof, tsc-errors
---

## Là gì

Đôi khi bạn chưa biết kiểu của một giá trị: dữ liệu đọc từ file JSON, câu trả lời của API, lỗi bắt được trong `catch`. TypeScript có hai kiểu "nhận mọi thứ":

| | `any` | `unknown` |
|---|---|---|
| Gán gì vào cũng được | ✔ | ✔ |
| Dùng ngay (`x.foo`, `x()`, `x + 1`) | ✔ **không kiểm tra gì** | ✘ phải kiểm tra kiểu trước |
| An toàn | ✘ | ✔ |

**`any`** nghĩa là "TypeScript, đừng kiểm tra gì nữa". Mọi lỗi gõ sai, sai kiểu, quên `await`… đều **im lặng** cho tới lúc chạy. Tệ hơn, `any` **lây lan**: mọi giá trị lấy ra từ một `any` cũng là `any`. Gắn `any` để "cho hết lỗi đỏ" là bịt miệng trình biên dịch chứ không sửa bug.

**`unknown`** nghĩa là "tôi chưa biết, nên hãy bắt tôi kiểm tra". Bạn phải [thu hẹp kiểu](#/syntax/ts-narrowing) (bằng `typeof`, `instanceof`, `in` hoặc [type guard](#/syntax/ts-type-guard)) trước khi dùng.

Quy tắc: **không dùng `any`**. Khi thật sự chưa biết kiểu, dùng `unknown`.

## Cú pháp

```ts
let a: any = ...;          // tránh
let u: unknown = ...;      // dùng thay thế

if (typeof u === 'string') u.toUpperCase();     // sau khi kiểm tra: được dùng
const data: unknown = JSON.parse(text);          // dữ liệu từ ngoài vào
```

## Ví dụ — sửa và bấm ▶ Thử ngay

`any` để lọt bug tới lúc chạy:

```ts try
const order: any = { id: 'SO-1', quantity: 12 };

console.log(order.quantiy);           // undefined: gõ sai, TypeScript KHÔNG báo
console.log(order.quantity + '1');    // '121': không ai cảnh báo
try {
  order.ship();                       // gọi hàm không tồn tại: chỉ lỗi lúc chạy
} catch (e) {
  console.log('runtime error:', (e as Error).message);
}
```

`unknown` bắt bạn kiểm tra trước:

```ts try
function quantityOf(data: unknown): number {
  // data.quantity;   ← tsc: 'data' is of type 'unknown'
  if (typeof data === 'object' && data !== null && 'quantity' in data && typeof data.quantity === 'number') {
    return data.quantity;
  }
  throw new Error(`No numeric quantity in ${JSON.stringify(data)}`);
}

console.log(quantityOf(JSON.parse('{"quantity": 12}')));
try {
  quantityOf(JSON.parse('{"quantity": "12"}'));
} catch (e) {
  console.log((e as Error).message);
}
```

## Khi nào dùng / khi nào không

- **`unknown`**: dữ liệu từ bên ngoài (JSON, API, `catch`), tham số của hàm kiểm tra kiểu.
- **Kiểu cụ thể** (interface, union…): mọi chỗ còn lại.
- **`any`**: hầu như không bao giờ. Nếu một thư viện cũ buộc phải dùng, giới hạn nó trong một dòng và đổi sang kiểu thật ngay sau đó.

## Lỗi hay gặp

- **Thêm `: any` để hết lỗi biên dịch**: lỗi biến mất khỏi màn hình nhưng bug vẫn còn. Đọc thông điệp lỗi và sửa đúng nguyên nhân (xem [đọc lỗi tsc](#/syntax/tsc-errors)).
- **`as any`** để ép một giá trị qua chỗ kiểm tra: cùng vấn đề.
- **Dùng `unknown` rồi ép kiểu `as Order` ngay**: không khác gì `any`. Hãy kiểm tra thật.
- **Quên rằng `JSON.parse` trả về `any`**: gán nó vào biến kiểu `unknown` hoặc kiểm tra trước khi tin.
