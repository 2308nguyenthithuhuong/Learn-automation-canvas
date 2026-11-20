# A2-02 — Arrow function `=>`

Ngoài `function`, TypeScript có một cách viết hàm ngắn hơn: [A] **arrow function** (hàm mũi tên). Trong code test hiện đại bạn sẽ gặp kiểu này nhiều nhất, đặc biệt khi truyền một hàm vào hàm khác (`test('...', async ({ page }) => { ... })`).

```ts
// cách cũ
export function orderLabel(order: string, prefix = 'Order'): string {
  return `${prefix} ${order}`;
}

// arrow function, thân hàm có { } → phải có return
export const orderLabel = (order: string, prefix = 'Order'): string => {
  return `${prefix} ${order}`;
};

// arrow function, thân là MỘT biểu thức → không cần { } và return
export const orderLabel = (order: string, prefix = 'Order'): string => `${prefix} ${order}`;
```

Đọc như sau: "`orderLabel` là một hằng, giá trị của nó là một hàm nhận `(order, prefix)` và trả về...". Kiểu kết quả (`: string`) đứng sau dấu `)` và trước `=>`.

Bẫy hay gặp: viết `=> { a + b }` (có ngoặc nhọn nhưng quên `return`) thì hàm trả về `undefined`.

### Cộng ngày

Một `Date` thực chất là số mili-giây kể từ 1970. Một ngày có `24 * 60 * 60 * 1000 = 86_400_000` mili-giây:

```ts
const later = new Date(d.getTime() + 3 * 86_400_000);   // d + 3 ngày
```

## Đề bài

`work.ts` đang chứa `pad2` và `formatDate` của bài trước, viết bằng `function` (đã đúng).

1. Viết lại `pad2` và `formatDate` thành arrow function (`export const pad2 = (...) => ...`). Giữ `sep = '-'`.
2. Viết thêm `shiftDays(d, days)` bằng arrow function: trả về một `Date` **mới**, cách `d` đúng `days` ngày (`days` có thể âm). Không được sửa `d`.

   `formatDate(shiftDays(new Date(Date.UTC(2026, 2, 30)), 3))` → `'2026-04-02'`

## Kiểm tra ẩn

- Kết quả của `pad2` / `formatDate` vẫn đúng như bài trước.
- `shiftDays` với số ngày âm, số 0, qua năm mới; `d` ban đầu không bị thay đổi.
- Không còn từ khoá `function`; cả ba hàm là `const ... = (...) => ...`.
