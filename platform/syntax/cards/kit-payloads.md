---
id: kit-payloads
title: salesOrder / purchaseOrder / goodsIssue và salesOrders(...) — dựng message dữ liệu test
cat: C
summary: Các payload builder trả về một message đơn hàng hợp lệ với giá trị mặc định "bình thường"; bạn chỉ ghi đè trường kịch bản quan tâm. salesOrders/purchaseOrders/goodsIssues gói message thành cặp { topic, messages } cho publishMessages; quantity() cho số lượng ngẫu nhiên để hai lần chạy không liên kết với nhau.
related: kit-publish-messages, kit-run-stamp, ts-partial, spread, rest-parameter, object-literal, ts-type-alias
---

## Là gì

Trong app luyện tập, đơn hàng chỉ ra đời bằng cách **publish message** (gửi một bản mô tả đơn vào hệ thống). Mỗi message có nhiều trường, nhưng một kịch bản thường chỉ quan tâm một hai trường (ví dụ "chưa xác nhận", "tạo 20 ngày trước"). Một **payload builder** (hàm dựng message) điền mọi thứ khác bằng giá trị mặc định **hợp lệ, không có gì đặc biệt**, để test chỉ ghi rõ điều nó kiểm tra.

## Cú pháp

```ts
import { salesOrder, purchaseOrder, goodsIssue, salesOrders, purchaseOrders, goodsIssues, quantity, type SalesOrderSpec } from '@utils/payloads';

salesOrder(spec: Partial<SalesOrderSpec> & { salesOrderNumber: string }): Record<string, unknown>
purchaseOrder(spec: Partial<PurchaseOrderSpec> & { purchaseOrderNumber: string }): Record<string, unknown>
goodsIssue(purchaseOrderNumber: string): Record<string, unknown>

salesOrders(...messages) / purchaseOrders(...messages) / goodsIssues(...messages): SeedPair   // { topic, messages }
quantity(): number    // 201..900, random
```

`SalesOrderSpec`: `salesOrderNumber, material, plant, quantity, confirmedQuantity` (0 = chưa xác nhận → "Pending Confirmation"), `createdDaysAgo` (≥ 11 khi chưa xác nhận → cảnh báo quá hạn), `requestedDate, customer`.

## Bên trong — từng bước

1. `salesOrder(spec)` trả `{ material: '102099', plant: 'A301', quantity: 150, confirmedQuantity: spec.quantity ?? 150, createdDaysAgo: 1, customer: 'Northwind', ...spec }`.
   - [Spread](#/syntax/spread) `...spec` đứng **sau** → giá trị bạn truyền **thắng** mặc định.
   - `confirmedQuantity` mặc định bằng **quantity của bạn**: đổi quantity thì đơn vẫn "đã xác nhận đủ".
2. Kiểu `Partial<SalesOrderSpec> & { salesOrderNumber: string }` ([Partial](#/syntax/ts-partial)): mọi trường không bắt buộc, **trừ** số đơn.
3. `purchaseOrder` giống vậy (material, plant, quantity mặc định).
4. `goodsIssue(po)` = `{ purchaseOrderNumber: po }` — một lần xuất hàng trên PO đã liên kết đưa SO sang "In Transit".
5. `salesOrders(...messages)` = `{ topic: 'sales-orders', messages }` ([rest parameter](#/syntax/rest-parameter) gom mọi đối số thành mảng).
6. `quantity()` = `201 + Math.floor(Math.random() * 700)`.

Chạy được:

```ts try
function salesOrder(spec: Record<string, unknown> & { salesOrderNumber: string }) {
  return { material: '102099', plant: 'A301', quantity: 150, confirmedQuantity: (spec.quantity as number) ?? 150, createdDaysAgo: 1, customer: 'Northwind', ...spec };
}
const salesOrders = (...messages: Record<string, unknown>[]) => ({ topic: 'sales-orders', messages });

console.log(salesOrder({ salesOrderNumber: 'X1SOTST' }));
console.log(salesOrder({ salesOrderNumber: 'X2SOTST', quantity: 300 }).confirmedQuantity);   // 300
console.log(salesOrder({ salesOrderNumber: 'X3SOTST', confirmedQuantity: 0, createdDaysAgo: 20 }));
console.log(salesOrders(salesOrder({ salesOrderNumber: 'X4SOTST' })).topic);                 // sales-orders
```

## Ví dụ

```ts
const RUN = runStamp('linking');
const SO = `${RUN}1SOTST`;
const PO = `${RUN}1POTST`;
const qty = quantity();                       // same random quantity on both: they link to each other only

await publishMessages([
  purchaseOrders(purchaseOrder({ purchaseOrderNumber: PO, material: '102055', quantity: qty })),
  salesOrders(salesOrder({ salesOrderNumber: SO, material: '102055', quantity: qty })),
]);
// later: goodsIssues(goodsIssue(PO)) moves SO to In Transit
```

## Bẫy nó chặn giúp bạn

- **Message thiếu trường bắt buộc** → mặc định luôn hợp lệ.
- **Test "nói nhiều hơn cần thiết"** → chỉ ghi trường kịch bản cần; người đọc thấy ngay điều đang được kiểm.
- **Liên kết chéo giữa các lần chạy**: SO và PO tự liên kết khi **cùng material và quantity**. Hai lần chạy cùng dùng quantity 150 có thể liên kết đơn của nhau → dùng `quantity()`.

## Lỗi hay gặp

- **Chép lại các mặc định** (`material: '102099', plant: 'A301', …`) trong test → khi mặc định đổi, test lệch. Chỉ ghi đè cái cần.
- **Đặt `...overrides` TRƯỚC mặc định của kịch bản** trong builder tự viết → mặc định đè mất lựa chọn của người gọi. Thứ tự: mặc định trước, `...overrides` sau.
- **Đổi quantity mà quên đơn chưa xác nhận**: muốn "Pending Confirmation" phải ghi rõ `confirmedQuantity: 0`.
- **Số đơn viết cứng** (`'SO-99999'`) → lần chạy thứ hai đụng dữ liệu lần một. Dùng [runStamp](#/syntax/kit-run-stamp).
