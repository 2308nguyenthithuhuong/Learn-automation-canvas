---
id: canvas-feed-projection
title: Feed WebSocket chiếu theo cột ($select) — chỉ cột đang hiện mới được gửi
cat: C
summary: Grid nhận hàng qua một WebSocket; server chỉ gửi đúng những thuộc tính có trong danh sách cột ($select), nên muốn đọc một thuộc tính từ feed thì phải thêm nó làm cột.
related: kit-capture-feed-rows, kit-grid-columns, pw-websocket, pw-page-on, json, split-join, canvas-details-panel-only-dom
---

## Là gì

Grid canvas không lấy dữ liệu bằng một lời gọi HTTP mà qua **WebSocket** (một kết nối hai chiều luôn mở: server đẩy dữ liệu xuống bất cứ lúc nào). Mỗi **khung** (frame) là chữ JSON; nhiều thông điệp có thể nằm chung một khung, ngăn nhau bởi ký tự **record separator** `\x1e` (mã ASCII 30).

Khi mở feed, grid gửi lên danh sách cột nó cần hiển thị, ví dụ `$select=sales_order_number,active_stage,quantity`. Server chỉ trả **đúng** những thuộc tính đó; đây gọi là **chiếu** (projection). Hệ quả cho tester:

- Một thuộc tính **không phải cột** thì **không bao giờ đến** qua feed, dù đơn hàng có giá trị đó.
- Muốn đọc nó, **thêm cột** ([`addGridColumn`](#/syntax/kit-grid-columns)): grid tải lại, mở feed mới với `$select` mới, các hàng được gửi lại kèm thuộc tính mới.
- Cột là trạng thái **dùng chung trên server**: thêm thì phải gỡ trong `finally` ([conv-cleanup-finally](#/syntax/conv-cleanup-finally)).
- Cập nhật đến **sau**, dưới dạng thêm thông điệp `Rows` cho cùng `documentId`: giữ bản mới nhất.

Hình dạng một thông điệp hàng:

```json
{ "target": "Rows", "item": { "documentId": "so-10004",
  "document": { "Attributes": { "sales_order_number": { "Value": "SO-10004" }, "active_stage": { "Value": "Order Confirmed" } } } } }
```

## Cú pháp

```ts
// Attach BEFORE the first navigation: a socket opened earlier is missed.
page.on('websocket', (socket) => {
  if (!socket.url().includes('/ws/feed')) return;
  socket.on('framereceived', (frame) => {
    if (typeof frame.payload !== 'string') return;
    for (const message of frame.payload.split('\x1e')) { /* JSON.parse, keep target === 'Rows' */ }
  });
});
```

Trong spec, dùng [`captureFeedRows(page)`](#/syntax/kit-capture-feed-rows) (xem thêm [page.on('websocket')](#/syntax/pw-websocket)).

## Ví dụ — tách và đọc một khung

```ts try
const RS = String.fromCharCode(0x1e);
const frame =
  JSON.stringify({ target: 'Rows', item: { documentId: 'so-10004', document: { Attributes: { sales_order_number: { Value: 'SO-10004' }, active_stage: { Value: 'Order Confirmed' } } } } }) + RS +
  JSON.stringify({ type: 6 }) + RS +   // keepalive, not a row
  JSON.stringify({ target: 'Rows', item: { documentId: 'so-10004', document: { Attributes: { sales_order_number: { Value: 'SO-10004' }, active_stage: { Value: 'In Transit' } } } } }) + RS;

const rows = new Map<string, Record<string, string>>();
for (const message of frame.split(RS)) {
  if (!message.trim()) continue;
  const parsed = JSON.parse(message);
  const attributes = parsed.item?.document?.Attributes;
  if (parsed.target !== 'Rows' || !attributes) continue;
  const row: Record<string, string> = {};
  for (const [name, cell] of Object.entries<any>(attributes)) row[name] = String(cell?.Value ?? '');
  rows.set(parsed.item.documentId, row);   // latest wins
}
console.log([...rows.values()]);                    // one row, active_stage 'In Transit'
console.log('customer' in [...rows.values()][0]);   // false: not a column, never sent
```

Trong spec:

```ts
const feed = captureFeedRows(page);              // before openAuthenticatedApp
await openAuthenticatedApp(page, '/ops/dashboard');
await addGridColumn(page, grid, 'Customer');
try {
  await expect.poll(() => feed.rows().find((r) => r.sales_order_number === 'SO-10004')?.customer,
    { message: 'the feed never sent SO-10004 with its customer', timeout: 15_000 }).toBe('Northwind');
} finally {
  await restoreQuietly(() => removeGridColumn(page, grid, 'Customer'), 'the Customer column');
}
```

## Lỗi hay gặp

- **Gắn listener sau `page.goto`** → socket đã mở, khung đầu tiên đã qua. Gắn trước khi điều hướng.
- **`JSON.parse(frame.payload)` cả khung** → lỗi cú pháp, vì khung chứa nhiều thông điệp nối bằng `\x1e`. Tách trước.
- **Tìm thuộc tính chưa là cột** → `undefined` mãi mãi. Thêm cột, rồi tìm hàng **có** thuộc tính đó (`'customer' in r`).
- **Đọc nhầm hàng cũ không có cột mới**: feed của một dashboard đã xem trước vẫn đẩy hàng không có cột mới. Lọc theo sự có mặt của thuộc tính, hoặc `reset()` rồi mở lại trang.
- **Tên thuộc tính khác nhãn cột**: cột "Customer" đến dưới tên `customer`, "Sales Order Number" là `sales_order_number`. In một hàng ra để xem tên thật.
- **Quên gỡ cột** → cột thừa ở lại cho mọi người dùng chung grid.
