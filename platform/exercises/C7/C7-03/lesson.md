# C7-03 — Step id không phải số thứ tự

Trong công cụ quản lý test case, mỗi step có một **id** được cấp **lúc step được tạo**. Người viết test case thường chèn thêm step, xoá step, kéo thả để sắp xếp lại — nên sau một thời gian, thứ tự **hiển thị** của các step không còn trùng với id của chúng:

| Thứ tự hiển thị | Id của step | Nội dung |
|---|---|---|
| 1 | **4** | Đăng nhập, mở dashboard Sales Orders |
| 2 | **8** | Mở hàng đầu tiên của grid |
| 3 | **6** | Mở tab Alerts của đơn |
| 4 | **9** | Mở tab Details: Sales Order Number trùng với tiêu đề panel |

Reporter của bộ test gửi kết quả **theo id**. Vì vậy spec phải:

- gắn `@steps:` với **id**, theo thứ tự hiển thị: `'@steps:4,8,6,9'`;
- đặt tên bằng chứng theo **id**: `attachStepShot(page, 8, 'first row opened')` → `step-8 — first row opened`.

```ts
test('...', { tag: ['@case:9300', '@steps:4,8,6,9'] }, async ({ page }) => {
  await test.step('step 4 — open Sales Orders', async () => {
    // ...
    await attachStepShot(page, 4, 'sales orders dashboard');
  });
  // ...
});
```

## Đề bài

Viết spec cho **TC-9300** theo bảng trên:

1. Tag `'@case:9300'` và `'@steps:4,8,6,9'`.
2. Bốn `test.step`, theo thứ tự hiển thị; mỗi step kết thúc bằng `attachStepShot` với **id** của step.
3. Step 4: `openAuthenticatedApp` + `openDashboardGrid(page, 'keep', 'Sales Orders')`. Step 8: `openFirstRow`. Step 6: `openDetailsTab(page, 'Alerts')` + `readRowAlerts`. Step 9: `openDetailsTab(page, 'Details')`, `Sales Order Number` bằng chữ trên `detailsPanelSubject(page)`.

## Kiểm tra ẩn

- Có bằng chứng `step-4 — …`, `step-8 — …`, `step-6 — …`, `step-9 — …`.
- Đã mở một hàng của grid *Sales Order Items*.
- Luật: đúng hai tag; không đánh số bằng chứng 1, 2, 3, 5.
