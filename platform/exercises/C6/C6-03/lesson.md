# C6-03 — Pipeline báo xanh nhưng không produce gì (bài debug)

Một lỗi rất hay gặp trong các bộ test doanh nghiệp thật: bước publish dữ liệu **báo thành công**, nhưng phía sau không có message nào thực sự được ghi (broker không kết nối được, sai topic, hết quyền…). Spec vẫn đi tiếp và **chờ** một đơn hàng không bao giờ tới. Ba phút sau nó fail với một thông điệp hoàn toàn lạc đề: *"no row on Sales Orders matches …"*. Người đọc báo cáo sẽ đi soi bộ lọc, soi grid… trong khi nguyên nhân nằm ở bước đầu tiên.

## Mỗi lần publish có một log

API publish của Mini Ops trả về `{ runId, status: 'succeeded' }` **trong mọi trường hợp**. Sự thật nằm ở log của lần chạy đó:

```
GET /api/ops/publish/<runId>/log   →   { runId, lines: string[] }
```

Một lần chạy tốt có dòng `producer: 1 message(s) written to sales-orders`. Một lần chạy hỏng thì log nói rõ là **0 message(s) written** — dù exit code vẫn là 0.

```ts
const log = (await (await fetch(`${APP_URL}/api/ops/publish/${runId}/log`)).json()) as { lines: string[] };
if (log.lines.some((line) => /0 message\(s\) written/.test(line))) {
  throw new Error(`Publish run ${runId} reported success but produced nothing:\n${log.lines.join('\n')}`);
}
```

(`publishMessages` của kit làm đúng việc này. Ở bài này bạn tự viết để hiểu vì sao nó cần.)

## Kiểm tra một Promise bị reject [B]

```ts
await expect(publish('sales-orders', [message])).rejects.toThrow(/produced nothing/);
```

Không có `await` phía trước thì dòng này không kiểm tra gì cả.

## Đề bài

Trong môi trường của bài này, producer **cố tình hỏng**. Chạy starter trước: nó publish, rồi chờ đơn trên dashboard và fail sau khoảng 20 giây với một thông điệp không nói gì về nguyên nhân.

1. Sửa `publish()`: sau khi nhận `runId`, đọc log của lần chạy đó; nếu log có dòng `0 message(s) written` (hoặc `error`), **throw** một `Error` nêu `runId`, topic và các dòng log.
2. Vì producer hỏng là điều chắc chắn ở đây, test phải chứng minh lỗi được báo **ngay tại bước publish**: thay phần chờ trên giao diện bằng `await expect(publish(...)).rejects.toThrow(/0 message\(s\) written/)`.
3. Bỏ phần mở dashboard và chờ đơn: đơn sẽ không bao giờ tới.

## Kiểm tra ẩn

- Server ghi nhận đúng **một** lần publish vào `sales-orders`.
- Luật: đọc `/log`, có `throw new Error(...)`, có `rejects.toThrow(...)`; không dùng `publishMessages`, `findSeededOrder` hay `waitForTimeout`.
