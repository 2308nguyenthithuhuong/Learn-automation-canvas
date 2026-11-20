# C6-04 — `runStamp` và quy ước mã đơn

Dữ liệu do test tạo ra **không bị xoá** sau khi chạy (trong hệ thống thật thường không có API xoá; ta chỉ "cho nghỉ hưu" dữ liệu cũ). Vì vậy mỗi lần chạy phải tạo đơn **mới, không trùng** với lần trước — nếu không, test có thể đọc nhầm đơn của hôm qua.

Quy ước của bộ test này:

```
${RUN}<số thứ tự><SO|PO>TST        ví dụ: K3M9Q2AB1SOTST, K3M9Q2AB1POTST
```

- `RUN` — tiền tố của **lần chạy** (8 ký tự chữ hoa/số);
- số thứ tự — đơn thứ mấy trong spec;
- `SO` / `PO` — đơn bán / đơn mua; `TST` — đuôi để ai cũng nhận ra đây là dữ liệu test.

## Vì sao không dùng `Math.random()`?

Nếu tiền tố được sinh **trong** worker, một worker khởi động lại (sau một test fail chẳng hạn) sẽ sinh tiền tố **khác** và không tìm lại được đơn mình vừa seed. [C] `runStamp(key)` (trong `@utils/seed`) khác ở chỗ:

- **ổn định trong một lần chạy** `playwright test` — gọi bao nhiêu lần, ở worker nào, cũng ra cùng một giá trị;
- **khác nhau giữa hai lần chạy**;
- `key` (thường là tên spec) trộn vào hai ký tự cuối, nên hai spec chạy cùng lúc không đụng mã nhau.

```ts
const RUN = runStamp('c6-04');      // ví dụ 'K3M9Q2AB'
runStamp('c6-04') === RUN;          // true
```

## Đề bài

1. Viết `orderNumber(index, kind)` trả về mã đơn theo quy ước trên, dùng `runStamp('c6-04')`.
2. Test 1 (đã có sẵn) kiểm tra quy ước và tính ổn định — đọc kỹ những gì nó yêu cầu.
3. Test 2: publish **một** purchase order `orderNumber(1, 'PO')` và **một** sales order `orderNumber(1, 'SO')` (cùng `publishMessages`, mỗi topic một nhóm), rồi chờ cả hai có mặt trong app bằng `apiGet` (`ops/orders/so-<mã>` và `ops/orders/po-<mã>` trả 200).

## Kiểm tra ẩn

- Server ghi nhận một lần publish `sales-orders` và một lần `purchase-orders`, mỗi lần một message.
- Luật: dùng `runStamp`; không dùng `Math.random` hay `Date.now`.
