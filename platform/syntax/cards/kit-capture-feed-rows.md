---
id: kit-capture-feed-rows
title: captureFeedRows — nghe WebSocket feed và giữ lại các hàng grid nhận được
cat: C
summary: Gắn một bộ nghe vào WebSocket feed của grid TRƯỚC khi điều hướng; trả về rows() / entries() / reset() để đọc giá trị thật của các hàng mà canvas chỉ vẽ ra thành pixel.
related: canvas-feed-projection, kit-grid-columns, pw-websocket, pw-page-on, pw-expect-poll, json, map, split-join
---

## Là gì

Hàng của canvas grid chỉ là **pixel**: không có chữ nào trong DOM để đọc. Nhưng dữ liệu phải đi từ server tới trình duyệt bằng cách nào đó — ở Ops app là qua một **WebSocket** (kết nối hai chiều luôn mở) tại `/ws/feed`. Mỗi hàng tới dưới dạng một tin nhắn JSON.

**`captureFeedRows`** nghe kết nối đó và gom các hàng lại trong một **Map** (bảng tra cứu khoá → giá trị), khoá là id tài liệu (document id) của hàng. Một hàng được gửi lại (cập nhật) sẽ **đè** bản cũ: luôn giữ bản mới nhất.

Lưu ý quan trọng: feed chỉ gửi **những cột grid đang hiển thị** (`$select`). Thuộc tính không phải là cột thì không bao giờ tới — xem [feed chiếu theo cột](#/syntax/canvas-feed-projection).

## Cú pháp

```ts
import { captureFeedRows, type FeedRow } from '@utils/grid';

const feed = captureFeedRows(page);   // BEFORE the first page.goto / openAuthenticatedApp
feed.rows();      // FeedRow[]                  — latest version of every row seen
feed.entries();   // Array<[documentId, FeedRow]>
feed.reset();     // forget everything seen so far
// FeedRow = Record<string, string>, keyed by attribute name: { sales_order_number: 'SO-10004', ... }
```

## Bên trong — từng bước

1. Tạo `rows = new Map<string, FeedRow>()`.
2. [`page.on('websocket', socket => …)`](#/syntax/pw-websocket) — đăng ký nghe **mọi** WebSocket trang mở từ giờ trở đi; bỏ qua socket nào có URL không chứa `/ws/feed`.
3. `socket.on('framereceived', frame => …)` — mỗi **frame** (gói dữ liệu) server gửi xuống. Bỏ frame nhị phân (`typeof frame.payload !== 'string'`).
4. Một frame có thể chứa **nhiều** tin nhắn, ngăn bởi ký tự phân tách bản ghi `\x1e` (mã 0x1E) → `payload.split(RECORD_SEPARATOR)`.
5. Mỗi tin nhắn: `JSON.parse` trong `try/catch` (tin nhắn hỏng thì bỏ qua). Chỉ giữ tin `target === 'Rows'` có `item.document.Attributes`.
6. Biến `{ customer: { Value: 'Northwind' }, … }` thành `{ customer: 'Northwind', … }` (mọi giá trị thành chuỗi).
7. `rows.set(documentId, row)` — bản mới đè bản cũ.
8. Trả về ba hàm đọc. Chúng đọc Map **tại thời điểm gọi**, nên hãy gọi chúng trong [`expect.poll`](#/syntax/pw-expect-poll).

Phần tách và đọc frame — chạy được:

```ts try
const RS = String.fromCharCode(0x1e);
const payload =
  JSON.stringify({ type: 1, target: 'Rows', item: { documentId: 'd4', document: { Attributes: { sales_order_number: { Value: 'SO-10004' }, quantity: { Value: 150 } } } } }) + RS +
  JSON.stringify({ type: 6 }) + RS;   // a keepalive, not a row

const rows = new Map<string, Record<string, string>>();
for (const message of payload.split(RS)) {
  if (!message.trim()) continue;
  const parsed = JSON.parse(message);
  const attributes = parsed.item?.document?.Attributes;
  if (parsed.target !== 'Rows' || !attributes) continue;
  const row: Record<string, string> = {};
  for (const [name, cell] of Object.entries(attributes)) row[name] = String((cell as { Value?: unknown }).Value ?? '');
  rows.set(parsed.item.documentId, row);
}
console.log([...rows.values()]);   // [ { sales_order_number: 'SO-10004', quantity: '150' } ]
```

## Ví dụ

```ts
const feed = captureFeedRows(page);            // listen first...
await openAuthenticatedApp(page);              // ...then navigate
await openDashboardGrid(page, 'keep', 'Sales Orders');

let row: FeedRow | undefined;
await expect.poll(() => {
  row = feed.rows().find((r) => r.sales_order_number === 'SO-10004');
  return !!row;
}, { message: 'the feed never sent SO-10004', timeout: 15_000 }).toBe(true);
expect(row!.active_stage, 'SO-10004 stage in the feed').toBe('Order Confirmed');
```

## captureApiPayloads / servedColumnValues — khi bảng tải qua HTTP

Bảng master data không dùng WebSocket mà gọi HTTP. `captureApiPayloads(page)` gom **nội dung** mọi response `/api/` thành công và trả về một hàm nối chúng thành một chuỗi; `servedColumnValues(payload, 'stage_name')` dùng regex `"stage_name"\s*:\s*"([^"]*)"` để lấy mọi giá trị khác nhau của một cột (đã sắp xếp). Cũng phải gắn **trước** khi điều hướng.

## Bẫy nó chặn giúp bạn

- **Canvas không có chữ**: bạn đọc giá trị thật từ mạng thay vì đoán pixel.
- **Nhiều tin trong một frame**: tách bằng `\x1e`, nếu không `JSON.parse` sẽ hỏng.
- **Hàng được cập nhật**: Map giữ bản mới nhất theo document id, không bị trùng.

## Lỗi hay gặp

- **Gắn sau khi điều hướng**: WebSocket đã mở trước khi bạn nghe → `rows()` mãi rỗng. Luôn gọi `captureFeedRows` **trước** `openAuthenticatedApp`.
- **Tìm một thuộc tính không phải là cột** (`r.customer` khi grid không có cột Customer) → `undefined` mãi. Thêm cột trước ([addGridColumn](#/syntax/kit-grid-columns)).
- **Dùng nhãn hiển thị làm khoá**: feed dùng tên thuộc tính (`sales_order_number`), không phải nhãn cột (`Sales Order Number`).
- **Feed của dashboard cũ vẫn chạy**: rows cũ (không có cột mới) lẫn vào. Gọi `feed.reset()` rồi mở lại trang để chỉ còn hàng của grid hiện tại.
- **Đọc `rows()` một lần ngay sau khi mở trang** → có thể chưa có gì. Đọc trong `expect.poll`.
