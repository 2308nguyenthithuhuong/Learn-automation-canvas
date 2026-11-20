# C4-03 — selectDashboard: đổi dashboard và chứng minh nó đứng yên

Ở C4-02 bạn đã tự viết cách sửa: đổi dashboard, chờ xem nó **đứng yên** vài giây, nếu không thì mở lại theo `dashboardId`. Framework gói đúng ý đó vào một helper.

## [C] `selectDashboard(page, name)` (`@utils/dashboard`)

1. Gọi `findDashboard` để biết **id** và **danh sách widget** của dashboard (từ API).
2. Nếu trang chưa hiện dashboard đó: mở picker, bấm đúng tên, chờ URL có `dashboardId=<id>`.
3. "Hiện" nghĩa là URL đúng id **và** mọi tiêu đề widget đang vẽ đều thuộc định nghĩa. Điều kiện này phải **còn đúng** thêm 3 giây.
4. Nếu không đứng yên: `page.goto('/ops/dashboard?dashboardId=<id>')` rồi kiểm tra lại. Vẫn không được thì báo lỗi, kèm tên các widget đang hiện.

```ts
const info = await findDashboard(page, 'Purchase Orders');
await selectDashboard(page, 'Purchase Orders');
const titles = (await page.locator('.widget-header__title').allInnerTexts()).map((t) => t.trim());
expect(titles).toEqual(info.widgetNames);
```

> Tại sao so với **API**? Vì định nghĩa dashboard là nguồn sự thật. Nhãn picker chỉ là chữ trên nút.

Mock của bài **bật bẫy race**: lần đổi dashboard đầu tiên (ngay sau khi app khởi động) bị dashboard mặc định vẽ đè. `selectDashboard` phải tự phát hiện và sửa.

## Đề bài

Hàm `renderedWidgets(page)` đã có sẵn.

1. Bước "Purchase Orders": đổi dashboard bằng `selectDashboard(page, 'Purchase Orders')`. Các widget đang hiện phải đúng bằng `info.widgetNames`, và grid có 8 hàng.
2. Bước "Sales Orders": làm tương tự với `'Sales Orders'`. Grid phải có 20 hàng.

## Kiểm tra ẩn

- App ghi nhận cả hai dashboard đã hiện.
- Không dùng `waitForTimeout`.
