# A3-08 — `Map` và `Set`

Nhiều màn hình nhận dữ liệu qua một **feed** (luồng cập nhật, ví dụ qua WebSocket): mỗi lần một tài liệu thay đổi, server gửi lại **cả dòng** với một `version` mới hơn. Một test lắng nghe feed sẽ thấy cùng một `documentId` nhiều lần, và đôi khi các bản tin đến **không đúng thứ tự**. Để biết trạng thái hiện tại, ta giữ lại bản có version cao nhất cho mỗi tài liệu.

[A] `Map` — bảng tra cứu key → value. Khác object thường: key là bất kỳ kiểu gì, giữ thứ tự thêm vào, có sẵn các lệnh tiện:

```ts
const latest = new Map<string, FeedRow>();
latest.set('DOC-1', row);        // ghi (ghi đè nếu đã có)
latest.get('DOC-1');             // đọc → FeedRow | undefined
latest.has('DOC-2');             // false
latest.size;                     // 1
[...latest.values()];            // mảng các value, theo thứ tự key được thêm lần đầu
```

[A] `Set` — tập hợp các giá trị **không trùng**:

```ts
const codes = new Set(['LATE', 'NO-ETA', 'LATE']);
codes.size;          // 2
codes.has('LATE');   // true
[...codes];          // ['LATE', 'NO-ETA'] — spread biến Set thành mảng
```

## Đề bài

Một dòng feed có dạng `{ documentId, version, stage }`. Trong `work.ts`:

1. `latestByDocument(rows)` — trả về một `Map` từ `documentId` tới dòng có **version cao nhất** của tài liệu đó. Hai dòng cùng version: dòng đến **sau** thắng.
2. `latestRows(rows)` — mảng các dòng thắng, theo thứ tự tài liệu **xuất hiện lần đầu** trong feed (dùng lại `latestByDocument`).
3. `distinctStages(rows)` — các `stage` khác nhau, theo thứ tự xuất hiện lần đầu.

## Kiểm tra ẩn

- Feed có bản tin đến sai thứ tự (version 3 trước version 2), có hai bản cùng version.
- Feed rỗng.
- Có `new Map`, `.get`, `.set`, `new Set`; không loại trùng bằng `indexOf` / `includes`.
