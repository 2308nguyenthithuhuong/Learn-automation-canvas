# C4-02 — Debug: dashboard "đổi rồi bị đổi ngược"

Bài debug: spec trong editor **có vẻ** đúng nhưng chạy thì fail. Đọc log, tìm nguyên nhân, rồi sửa.

## Bối cảnh

Khi app vừa khởi động, nó tải dashboard **mặc định** (My Overview). Nếu bạn đổi sang dashboard khác **ngay lúc đó**, app vẽ dashboard của bạn trước. Một lúc sau, lần tải mặc định (chậm) mới xong và **vẽ đè** lên. Lúc đó:

- nhãn picker vẫn ghi `Sales Orders`;
- URL vẫn có `dashboardId=dash-so`;
- nhưng các widget lại là của **My Overview**.

Vì vậy `expect(toggle).toHaveText(...)` và `expect(page).toHaveURL(...)` đều pass mà vẫn sai. Chúng chỉ chứng minh app **đã nhận cú click**, chưa chứng minh dashboard **đang hiện**.

## Nguyên tắc: tin widget, và tin khi nó **đứng yên**

Một lần đọc thấy grid xuất hiện chưa đủ, vì nó có thể biến mất một giây sau. Câu hỏi đúng là: "grid **còn** ở đó suốt N giây không?". Đây là dạng kiểm tra [C] `holdsFor(page, ms, check)` (`@utils/loading`) làm: gọi `check` lặp lại trong `ms` mili-giây và trả về `false` ngay khi có một lần sai.

```ts
const target = await findDashboard(page, 'Sales Orders');           // [C] { id: 'dash-so', ... } từ API
const stayed = await holdsFor(page, 3_000, async () => (await grid.count()) === 1);
if (!stayed) await page.goto(`/ops/dashboard?dashboardId=${target.id}`);   // [B] mở thẳng theo id
```

Mở trang bằng URL có `dashboardId` thì app tải **đúng** dashboard đó ngay từ đầu, nên không có cuộc đua nào nữa.

## Đề bài

1. Chạy spec và đọc log: bước nào fail, grid lúc đó là grid nào?
2. Sửa bước "switch to the Sales Orders dashboard":
   - lấy id bằng `findDashboard(page, 'Sales Orders')`;
   - sau khi click, dùng `holdsFor` để kiểm tra grid `Sales Order Items` **đứng yên** khoảng 3 giây;
   - nếu không: `page.goto` tới `/ops/dashboard?dashboardId=<id>` và chờ grid xuất hiện lại.
3. Hai bước sau giữ nguyên.

Chưa dùng `selectDashboard`: bài sau mới học helper đó.

## Kiểm tra ẩn

- Hàng được mở thuộc grid **Sales Order Items**, không phải grid "SO" của My Overview.
- Không dùng `waitForTimeout`.
