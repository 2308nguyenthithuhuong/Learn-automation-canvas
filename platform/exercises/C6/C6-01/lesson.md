# C6-01 — Payload builder với `Partial<>`

Trong module này, test **tự tạo dữ liệu** của mình: nó gửi (publish) các message mô tả đơn hàng vào hệ thống, giống cách các hệ thống nguồn gửi đơn thật. Mỗi message có rất nhiều trường, nhưng một kịch bản test thường chỉ quan tâm tới **một hai trường**. Phần còn lại nên là giá trị mặc định "bình thường, không có gì đặc biệt".

Đó là việc của một **payload builder** (hàm dựng message) [C]. Kit có sẵn `salesOrder(spec)` trong `@utils/payloads`:

```ts
salesOrder({ salesOrderNumber: 'X1SOTST' });
// → { material: '102099', plant: 'A301', quantity: 150, confirmedQuantity: 150,
//     createdDaysAgo: 1, customer: 'Northwind', salesOrderNumber: 'X1SOTST' }
```

## `Partial<T>` [A]

`SalesOrderSpec` là kiểu mô tả **đầy đủ** một đơn. `Partial<SalesOrderSpec>` là cùng kiểu đó nhưng **mọi trường đều không bắt buộc** — đúng thứ ta cần cho "những gì muốn ghi đè":

```ts
type Overrides = Partial<SalesOrderSpec>;
const a: Overrides = {};                     // hợp lệ
const b: Overrides = { quantity: 300 };      // hợp lệ
const c: Overrides = { quantity: '300' };    // lỗi kiểu: quantity là number
```

## Spread: thứ tự quyết định ai thắng [A]

```ts
const merged = { confirmedQuantity: 0, ...overrides };
```

Trường đứng **sau** sẽ ghi đè trường đứng trước. Vì vậy mặc định của *kịch bản* (`confirmedQuantity: 0`) đặt trước, còn `...overrides` đặt sau: người gọi vẫn có thể đổi nó nếu thật sự cần.

## Đề bài

Viết `unconfirmedOrder(salesOrderNumber, overrides)` trong `exercise.spec.ts`:

1. Kiểu của `overrides` là `Partial<SalesOrderSpec>`, mặc định `{}`.
2. Trả về `salesOrder(...)` với `confirmedQuantity: 0` (đơn **chưa xác nhận**), cộng với mọi thứ trong `overrides`, và đúng `salesOrderNumber` đã truyền vào.
3. Không chép lại các mặc định khác (material, plant, customer…): `salesOrder` đã lo việc đó.

Ba test có sẵn trong file kiểm tra kết quả; đừng sửa chúng.

## Kiểm tra ẩn

- Ba test của builder phải pass.
- Luật: dùng `Partial<SalesOrderSpec>`, dựng trên `salesOrder(...)`, có `...overrides`, và không chép lại giá trị mặc định của kit.
