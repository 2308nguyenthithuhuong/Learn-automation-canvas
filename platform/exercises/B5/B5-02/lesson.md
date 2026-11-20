# B5-02 — `locator.waitFor`: chờ skeleton biến mất

Nhiều app vẽ **skeleton** (khung xám nhấp nháy) trong lúc chờ dữ liệu. Trang đơn hàng của Order tracker có một skeleton `.skeleton` ("Loading order…"). Trong lúc skeleton còn đó, các ô giá trị **đã có** trong DOM nhưng còn **trống**.

## Vì sao đọc ngay lại sai

`textContent()` chỉ chờ **phần tử xuất hiện**. Ô `#order-key` xuất hiện ngay từ đầu (đang trống), nên lệnh đọc trả về `''` luôn, không chờ dữ liệu.

## `waitFor({ state })`

[B] `locator.waitFor({ state })` chờ phần tử đạt một **trạng thái**:

| `state` | Nghĩa |
|---|---|
| `'attached'` | có trong DOM |
| `'detached'` | **không còn** trong DOM |
| `'visible'` | đang hiển thị (mặc định) |
| `'hidden'` | không hiển thị, hoặc không có trong DOM |

```ts
await page.locator('.skeleton').waitFor({ state: 'detached', timeout: 10_000 });
const key = await page.locator('#order-key').textContent();   // giờ mới có dữ liệu
```

`waitFor` chờ tối đa `actionTimeout` (5 s), hoặc theo `timeout` bạn truyền vào.

> Nếu chỉ cần **khẳng định** chữ, `await expect(locator).toHaveText(...)` đã tự chờ. Dùng `waitFor` khi bạn cần **lấy giá trị ra** để làm việc khác (tính toán, ghép chuỗi, so sánh với API).

## Đề bài

1. Chạy starter. Log báo `Expected: "SO-10042"` và `Received: ""`. Vì sao?
2. Trước khi đọc, chờ `.skeleton` bị gỡ khỏi DOM bằng `waitFor({ state: 'detached' })`.
3. Đọc `#order-key` và `#active-stage`. Khẳng định chúng là `SO-10042` và `Pending Confirmation` (value assertion).

## Kiểm tra ẩn

- Luật: có `waitFor({ state: 'detached' })`; không dùng `waitForTimeout`.
