# A5-01 — Type annotation: thay mọi `any` bằng kiểu thật

TypeScript = JavaScript + **kiểu** (type). Kiểu không thay đổi cách code chạy; nó giúp **trình biên dịch** (`tsc`) bắt lỗi *trước khi* chạy, và giúp người đọc hiểu một hàm nhận gì, trả gì mà không cần đọc thân hàm.

[A] **Type annotation** — ghi kiểu sau dấu `:`

```ts
const run: string = 'RUN7Q';

function orderLabel(id: string, quantity: number): string {
//                  ^^^^^^^^^^  ^^^^^^^^^^^^^^^^   ^^^^^^ return type
  return `${id} x ${quantity}`;
}
```

Một số kiểu hay gặp:

| Kiểu | Ví dụ giá trị |
|---|---|
| `string`, `number`, `boolean` | `'SO-1'`, `12`, `true` |
| `string[]` (mảng chuỗi) | `['a', 'b']` |
| `{ id: string; quantity: number }` (object) | `{ id: 'SO-1', quantity: 3 }` |
| `{ quantity: number }[]` (mảng object) | `[{ quantity: 3 }]` |
| `RegExp` | `/^SO-\d+$/` |
| `void` (không trả gì) | |

[A] **`any`** = "kiểu gì cũng được": TypeScript **tắt kiểm tra** cho giá trị đó. Gọi `salesOrderNumber(5, 'x')` với tham số `any` vẫn biên dịch được — lỗi chỉ lộ ra lúc chạy, hoặc tệ hơn, không bao giờ lộ ra. Trong code test, `any` gần như luôn là một cái bẫy.

## Đề bài

`work.ts` có 5 hàm quen thuộc từ các module trước, nhưng mọi tham số và kết quả đều là `any`. Hãy:

1. thay từng `any` bằng kiểu thật (đọc thân hàm và chú thích để biết);
2. ghi kiểu trả về cho cả 5 hàm;
3. không đổi logic.

Kiểu `Order` đã được khai báo sẵn trong file, dùng nó cho `openOrders`.

## Kiểm tra ẩn

- Năm hàm vẫn cho kết quả đúng.
- Trình biên dịch phải **từ chối** những lời gọi sai kiểu, ví dụ `salesOrderNumber('RUN', '1')` hay `totalQuantity([{ quantity: '2' }])` — nếu còn kiểu quá lỏng, kiểm tra sẽ báo.
- Không còn `any` (cũng không dùng `unknown`); cả 5 hàm có kiểu trả về.
