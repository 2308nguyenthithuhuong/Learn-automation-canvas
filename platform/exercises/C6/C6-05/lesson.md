# C6-05 — Seed một lần: `seededAlready` / `markSeeded` trong `beforeAll`

Seed dữ liệu tốn thời gian (vài chục giây trong hệ thống thật), nên ta làm nó **một lần** cho cả file, trong [B] `test.beforeAll`. Nhưng `beforeAll` có thể chạy **nhiều lần** với cùng dữ liệu:

- một worker chết giữa chừng (test fail, crash) → Playwright mở worker mới → `beforeAll` chạy lại;
- nhiều nhóm `test.describe` cùng cần một bộ đơn, mỗi nhóm có `beforeAll` riêng.

Publish lại cùng mã đơn là **gửi lại** dữ liệu: đơn có thể bị ghi đè, alert tính lại, hoặc sinh trùng. Vì `runStamp` ổn định trong một lần chạy, ta có thể nhớ "tiền tố này đã seed rồi":

```ts
import { markSeeded, publishMessages, runStamp, seededAlready } from '@utils/seed';

const RUN = runStamp('my-spec');

test.beforeAll(async () => {
  if (seededAlready(RUN)) return;          // đã seed (hoặc đang dùng lại một lần chạy cũ)
  await publishMessages([...]);
  markSeeded(RUN);                         // chỉ đánh dấu khi publish đã thành công
});
```

[C] `seededAlready(stamp)` / `markSeeded(stamp)` lưu một file dấu nhỏ trong thư mục tạm, nên dấu vẫn còn khi worker khởi động lại.

## `E2E_REUSE_RUN` khi đang phát triển spec

Lúc đang sửa bước cuối của một spec dài, ta không muốn chờ seed mỗi lần chạy. Đặt biến môi trường `E2E_REUSE_RUN=<tiền tố của lần chạy trước>`: `runStamp()` trả về đúng tiền tố đó và `seededAlready()` trả về `true` — spec dùng lại đơn cũ và đi thẳng tới phần cần sửa. (Nền tảng luyện tập không cho đặt biến môi trường, nên phần này có trong câu hỏi trắc nghiệm.)

## Đề bài

File có **hai** nhóm `test.describe`, mỗi nhóm có `beforeAll` gọi `seedOnce()`; mỗi test chờ đơn có mặt trong app (đã viết sẵn).

1. Sửa `seedOnce()` để nó **bỏ qua** khi `seededAlready(RUN)`; ghi một dòng log nói rằng đã bỏ qua.
2. Sau khi publish thành công thì `markSeeded(RUN)`.

Starter đang publish ở **cả hai** `beforeAll` — test vẫn xanh, nhưng kiểm tra ẩn sẽ thấy hai lần publish.

## Kiểm tra ẩn

- Server nhận **đúng một** lần publish vào `sales-orders`.
- Hai test đều chạy và pass.
