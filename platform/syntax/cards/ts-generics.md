---
id: ts-generics
title: Kiểu có tham số <T> — Map<string, …>, Promise<T>, hàm generic
cat: A
summary: Dấu < > truyền một kiểu vào một kiểu khác hoặc một hàm (như tham số), ví dụ Map<string, Order>, Promise<number>, Array<T>, hay hàm first<T>(list: T[]): T.
related: map, ts-promise-type, ts-record, ts-partial, keyof-typeof
---

## Là gì

Một số kiểu là **khuôn**: một `Map` có thể chứa khóa chuỗi và giá trị số, hoặc khóa chuỗi và giá trị `Order`; một `Promise` có thể cho ra chuỗi hoặc số. Thay vì có một kiểu riêng cho từng trường hợp, TypeScript cho phép **truyền kiểu như tham số** trong ngoặc nhọn `< >`. Những kiểu/hàm như vậy gọi là **generic** ("tổng quát").

| Viết | Nghĩa |
|---|---|
| `Map<string, Order>` | Map khóa `string`, giá trị `Order` |
| `Map<string, string[]>` | Map khóa `string`, giá trị là mảng chuỗi (ví dụ gom theo mã tài liệu) |
| `Set<number>` | tập các số |
| `Promise<Order>` | Promise sẽ cho ra một `Order` |
| `Array<string>` | giống `string[]` |
| `Record<string, number>`, `Partial<Order>` | các kiểu tiện ích nhận tham số kiểu |

Bạn cũng có thể **viết hàm generic**: một hàm hoạt động với **mọi** kiểu nhưng vẫn giữ được kiểu chính xác. `T` là một **biến kiểu**: tên đặt cho "kiểu nào đó mà người gọi sẽ dùng".

## Cú pháp

```ts
const byId = new Map<string, Order>();
const p = new Promise<number>((resolve) => resolve(1));

function first<T>(list: T[]): T | undefined {
  return list[0];
}
first(['a', 'b']);          // T được suy ra là string → kết quả string | undefined
first<number>([1, 2]);      // ghi T tường minh

function pick<T, K extends keyof T>(obj: T, key: K): T[K] { return obj[key]; }   // ràng buộc: K phải là khóa của T
```

## Ví dụ — sửa và bấm ▶ Thử ngay

`Map<string, ...>` gom sự kiện theo mã tài liệu:

```ts try
interface DocEvent { documentId: string; step: string }

const events: DocEvent[] = [
  { documentId: 'D1', step: 'created' },
  { documentId: 'D2', step: 'created' },
  { documentId: 'D1', step: 'sent' },
];

const byDocument = new Map<string, DocEvent[]>();
for (const e of events) {
  const list = byDocument.get(e.documentId) ?? [];
  list.push(e);
  byDocument.set(e.documentId, list);
}

for (const [doc, list] of byDocument) {
  console.log(doc, list.map((e) => e.step));
}
```

Hàm generic giữ đúng kiểu đầu vào:

```ts try
function last<T>(list: T[]): T | undefined {
  return list[list.length - 1];
}

const id = last(['SO-1', 'SO-2']);          // string | undefined
const qty = last([3, 9, 4]);                // number | undefined
console.log(id?.toLowerCase(), (qty ?? 0) + 1);
```

Gom nhóm theo một hàm chọn khóa, generic với mọi kiểu dữ liệu:

```ts try
function groupBy<T>(items: T[], keyOf: (item: T) => string): Map<string, T[]> {
  const out = new Map<string, T[]>();
  for (const item of items) {
    const key = keyOf(item);
    out.set(key, [...(out.get(key) ?? []), item]);
  }
  return out;
}

const rows = [
  { id: 'SO-1', plant: 'P100' },
  { id: 'SO-2', plant: 'P200' },
  { id: 'SO-3', plant: 'P100' },
];
const byPlant = groupBy(rows, (r) => r.plant);
console.log([...byPlant.keys()], byPlant.get('P100')?.map((r) => r.id));
```

## Lỗi hay gặp

- **Không ghi tham số kiểu khi tạo rỗng**: `new Map()` có kiểu `Map<any, any>`, mất kiểm tra. Viết `new Map<string, Order>()`.
- **Dùng `any` thay cho `T`**: `function first(list: any[]): any` mất kiểu của kết quả. Generic giữ được kiểu.
- **Nhầm `< >` với so sánh**: trong file `.tsx`, `<T>` đứng trước arrow function có thể bị hiểu là thẻ JSX; viết `<T,>` hoặc dùng `function`.
- **Đặt quá nhiều tham số kiểu**: một hàm có `<A, B, C, D>` thường là dấu hiệu nên tách nhỏ.
- **Ghi tham số kiểu khi TypeScript suy ra được**: `first<string>(['a'])` thừa; để TypeScript tự suy ra cho gọn.
