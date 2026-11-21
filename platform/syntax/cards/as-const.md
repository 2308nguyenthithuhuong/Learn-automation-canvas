---
id: as-const
title: as const — giữ nguyên giá trị chữ, chỉ đọc
cat: A
summary: Đặt as const sau một giá trị để TypeScript giữ đúng các literal ('Open' thay vì string) và coi mọi thứ là readonly; nền tảng cho keyof typeof.
related: keyof-typeof, ts-union-literal, ts-enum, const, promise-race
---

## Là gì

Khi bạn viết `const statuses = ['Open', 'Closed']`, TypeScript suy ra kiểu `string[]`: "một mảng chuỗi nào đó". Nó **quên** rằng chỉ có `'Open'` và `'Closed'`, và mảng có thể bị `push` thêm. Tương tự, `{ kind: 'SO' }` có kiểu `{ kind: string }`.

**`as const`** đặt sau một giá trị nói với TypeScript: "**đây là hằng, giữ đúng từng giá trị**":
- chuỗi/số giữ nguyên dạng literal: `'Open'` thay vì `string`;
- mảng trở thành **tuple chỉ đọc**: `readonly ['Open', 'Closed']`;
- mọi thuộc tính object thành `readonly`.

Nhờ đó bạn có thể **sinh ra kiểu từ giá trị**: một danh sách hằng duy nhất vừa dùng lúc chạy (duyệt, hiển thị) vừa làm kiểu (xem [keyof typeof](#/syntax/keyof-typeof)). Không còn chuyện danh sách và kiểu bị lệch nhau.

Cũng hay gặp trong [`Promise.race`](#/syntax/promise-race): `.then(() => 'classic' as const)` để kết quả có kiểu `'classic'` chứ không phải `string`.

## Cú pháp

```ts
const STATUSES = ['Open', 'In Transit', 'Delivered'] as const;
type Status = (typeof STATUSES)[number];          // 'Open' | 'In Transit' | 'Delivered'

const COLUMNS = { id: 'Order', plant: 'Plant' } as const;
type ColumnKey = keyof typeof COLUMNS;            // 'id' | 'plant'

const kind = 'SO' as const;                       // kiểu 'SO'
```

## Ví dụ — sửa và bấm ▶ Thử ngay

(Phần chạy được là JavaScript; hiệu ứng về kiểu ghi trong chú thích.)

```ts try
const STATUSES = ['Open', 'In Transit', 'Delivered'] as const;
type Status = (typeof STATUSES)[number];   // 'Open' | 'In Transit' | 'Delivered'

function isStatus(text: string): text is Status {
  return (STATUSES as readonly string[]).includes(text);
}

for (const text of ['Open', 'Lost', 'Delivered']) {
  console.log(text, isStatus(text) ? 'valid' : 'INVALID');
}
// STATUSES.push('Lost');   // tsc: Property 'push' does not exist on type 'readonly [...]'
```

Object hằng làm "bảng tra" duy nhất cho cả code lẫn kiểu:

```ts try
const COLUMNS = {
  id: 'Order',
  plant: 'Plant',
  status: 'Status',
} as const;

type ColumnKey = keyof typeof COLUMNS;          // 'id' | 'plant' | 'status'

function header(key: ColumnKey): string {
  return COLUMNS[key];
}
console.log(header('plant'));
console.log(Object.values(COLUMNS));            // dùng lúc chạy
// header('qty');                               // tsc: '"qty"' is not assignable to 'ColumnKey'
```

Khác biệt giữa có và không có `as const` (xem bằng cách rê chuột trong trình soạn thảo):

```ts try
const a = { kind: 'SO' };             // { kind: string }
const b = { kind: 'SO' } as const;    // { readonly kind: 'SO' }
a.kind = 'anything';                  // được
// b.kind = 'PO';                     // tsc: Cannot assign to 'kind' because it is a read-only property
console.log(a.kind, b.kind);
```

## Lỗi hay gặp

- **Nghĩ rằng `as const` đóng băng lúc chạy**: không, nó chỉ là kiểu. Lúc chạy vẫn sửa được (nếu bỏ qua lỗi biên dịch). Muốn khóa thật: `Object.freeze`.
- **Nhầm với `const`**: `const` chỉ khóa **biến**; `as const` khóa **kiểu của giá trị** (literal + readonly).
- **Gọi `.includes(text)` trên tuple `as const` với `text: string`**: TypeScript báo lỗi vì `string` rộng hơn các literal. Ép về `readonly string[]` như ví dụ trên.
- **Đặt `as const` sai chỗ**: phải đứng **sau** giá trị: `[...] as const`, không phải `const as`.
- **Quên `[number]`**: `typeof STATUSES` là kiểu của **cả tuple**; `(typeof STATUSES)[number]` mới là "một phần tử bất kỳ của nó".
