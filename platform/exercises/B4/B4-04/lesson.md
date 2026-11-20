# B4-04 — `.not`: alert CNF05 không còn nữa

Đặt `.not` trước một web-first assertion thì nó thành **phủ định**:

```ts
await expect(card).not.toBeVisible();   // [B] chờ tới khi card KHÔNG còn hiển thị
await expect(cards).toHaveCount(0);     // [B] cách viết khác: không còn phần tử nào khớp
```

`.not` **cũng tự thử lại**. Nếu alert còn đó, Playwright chờ (tối đa 5 giây) cho tới khi nó biến mất. Khác với cách đọc giá trị `expect(await card.isVisible()).toBe(false)`: cách đó chỉ đọc **một lần**, đúng lúc alert chưa kịp biến mất.

## Bẫy: phủ định pass vì locator sai

Locator không khớp gì thì "không hiển thị" **luôn đúng**. Gõ nhầm `CNF5` thì test vẫn xanh, dù alert vẫn nằm đó. Vì vậy, một kiểm tra phủ định tốt luôn đi theo cặp:

1. chứng minh điều đó **đang đúng** bằng chính locator ấy (`toBeVisible`);
2. làm hành động;
3. khẳng định nó **không còn** (`.not`).

## Thẻ alert

```html
<div class="alert-card alert-card--low" data-code="CNF05">
  <span class="alert-card__code">CNF05</span>
  <span class="alert-card__description">Order not confirmed within 3 working days</span>
  <span class="alert-card__severity">Low</span>
</div>
```

Khi đơn không còn alert nào, tab Alerts hiện `<div class="noAlerts">No alerts</div>`.

## Đề bài

Đơn hàng mang alert **CNF05** ("chưa xác nhận"). Submit đơn (tick **Reviewed** rồi bấm **Submit** ở tab Details) sẽ xác nhận nó. App tính lại khoảng **2 giây** sau đó và gỡ CNF05.

1. Mở tab **Alerts**, khẳng định thẻ CNF05 **hiển thị**.
2. Về tab **Details**, tick Reviewed, bấm Submit.
3. Mở lại tab **Alerts**, khẳng định CNF05 **không còn** bằng `.not`.
4. Khẳng định `.noAlerts` hiện `No alerts`.

Tab là `page.locator('span.detail-tabs-area__tabs--title', { hasText: /^Alerts$/ })`.

## Kiểm tra ẩn

- Luật: có `.not.toXxx(`; không dùng `isVisible()` và `waitForTimeout`.
- Tab Alerts được mở ít nhất 2 lần; đơn được Submit đúng một lần.
- App đã gỡ CNF05 **trong lúc** test còn chạy, tức là test thật sự đã chờ.
