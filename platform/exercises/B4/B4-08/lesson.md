# B4-08 — Debug: `expect(await isVisible())` fail vì không chờ

Bài **debug**. Một đồng nghiệp viết spec kiểm tra tab Alerts. Trên máy của họ spec "lúc pass lúc fail". Trong bài này, độ trễ của tab Alerts được đặt cố định là **2,5 giây**, nên spec **luôn** fail. Nhờ vậy bạn thấy được nguyên nhân thay vì phải đoán.

## Đọc log

```
Error: expect(received).toBe(expected)
Expected: true
Received: false
```

Hãy tự hỏi:

1. Log có nói **chờ** gì không? → **Không**. Không có `Timeout 5000ms`, không có "waiting for…". Assertion fail **ngay lập tức**.
2. `expect(received)` nghĩa là gì? → Đây là **value assertion**: nó nhận giá trị `false` đã đọc xong từ trước.
3. `isVisible()` đọc lúc nào? → Ngay sau khi bấm tab, khi app còn đang hiện `Loading alerts…`.

## Hai loại assertion, đặt cạnh nhau

```ts
expect(await card.isVisible()).toBe(true);   // đọc MỘT lần, rồi so sánh: không chờ
await expect(card).toBeVisible();            // hỏi lại trang tới khi đúng (tối đa 5 giây)
```

Nhìn vào chỗ đặt `await` là phân biệt được: `expect(await …)` là value assertion; `await expect(locator)` là web-first.

Quy tắc: **dữ liệu trên trang thì dùng web-first assertion.** Chỉ đọc giá trị ra (`isVisible`, `count`, `innerText`…) khi bạn thật sự cần con số hay chuỗi đó để làm việc khác.

## Đề bài

1. Chạy starter, đọc log như trên.
2. Sửa **hai** assertion thành web-first: `toBeVisible()` cho thẻ LATE01, `toHaveCount(2)` cho danh sách thẻ.
3. Không thêm `waitForTimeout`. Nó "chữa" được ở đây nhưng sẽ fail lại trên một máy chậm hơn.
4. Trả lời quiz.

## Kiểm tra ẩn

- Luật: có `toBeVisible(` và `toHaveCount(2)`; không còn `expect(await …)`; không dùng `waitForTimeout`.
- Tab Alerts được mở.
