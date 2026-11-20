# A5-04 — `Record`, `Partial` và `Promise<T>`

Ba **kiểu generic** (kiểu có tham số trong dấu `< >`) bạn sẽ đọc thấy liên tục trong chữ ký hàm của code test.

[A] **`Record<K, V>`** — object dùng như "từ điển": khóa kiểu `K`, giá trị kiểu `V`. Ví dụ các cặp nhãn → giá trị đọc từ panel chi tiết:

```ts
const details: Record<string, string> = { Order: 'SO-1001', Status: 'Open' };
details['Status'];   // string
```

[A] **`Partial<T>`** — giống `T` nhưng **mọi thuộc tính đều optional**. Rất hợp cho hàm tạo dữ liệu test: người gọi chỉ truyền thứ họ quan tâm, phần còn lại lấy mặc định:

```ts
interface User { name: string; role: string }
const DEFAULT_USER: User = { name: 'tester', role: 'Viewer' };

function user(overrides: Partial<User> = {}): User {
  return { ...DEFAULT_USER, ...overrides };   // spread (A3): later keys win
}
user({ role: 'Planner' });   // { name: 'tester', role: 'Planner' }
```

Lưu ý `Partial<User>` vẫn **từ chối thuộc tính lạ** và **sai kiểu**: `user({ role: 5 })` là lỗi biên dịch.

[A] **`Promise<T>`** (đã gặp ở A4) — kiểu trả về của mọi hàm `async`. Đọc chữ ký `async function rowDetailValues(...): Promise<Record<string, string>>` là biết ngay: phải `await`, và sẽ nhận một từ điển chuỗi → chuỗi.

## Đề bài

Trong `work.ts`, `SalesOrderSpec` và `DEFAULT_SPEC` có sẵn.

1. `salesOrderSpec(spec)` — tham số kiểu `Partial<SalesOrderSpec>` (mặc định `{}`), trả về `SalesOrderSpec` đầy đủ: giá trị mặc định, ghi đè bằng những gì được truyền.
2. `rowDetailValues(readPairs)` — `await readPairs()` (cho ra mảng cặp `[label, value]`), trả về `Promise<Record<string, string>>` với nhãn và giá trị đã `trim()`.
3. `countByStatus(statuses)` — trả về `Record<string, number>`: mỗi trạng thái xuất hiện bao nhiêu lần.

## Kiểm tra ẩn

- Ghi đè một, nhiều hoặc không thuộc tính nào; `DEFAULT_SPEC` không được bị sửa.
- Cặp có khoảng trắng thừa; danh sách rỗng.
- Trình biên dịch phải chấp nhận `salesOrderSpec({ quantity: 3 })` và từ chối `salesOrderSpec({ quantity: '3' })` hay thuộc tính lạ.
