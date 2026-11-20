# B2-05 — Debug: strict mode violation

Bài **debug**: code đã viết sẵn nhưng đang fail. Nhiệm vụ của bạn là **chạy, đọc log, hiểu vì sao**, rồi sửa đúng chỗ.

## Khái niệm

Playwright chạy locator ở **strict mode** (chế độ nghiêm ngặt): mọi hành động (`click`, `fill`…) và hầu hết `expect` trên một phần tử đòi locator khớp **đúng một** phần tử. Khớp từ 2 trở lên, Playwright dừng ngay và báo:

```
Error: strict mode violation: getByText('Pending') resolved to 2 elements:
    1) <td>Pending</td> aka getByRole('cell', { name: 'Pending', exact: true })
    2) <td>Pending Review</td> aka getByText('Pending Review')
```

Log liệt kê **từng** phần tử bị khớp, kèm gợi ý locator cho mỗi cái. Đó là manh mối để sửa.

Vì `getByText('Pending')` so khớp **một phần**, nó khớp luôn "Pending Review". Hai cách sửa đúng:

```ts
page.getByText('Pending', { exact: true });   // [B] exact text match
page.getByText(/^Pending$/);                   // [A] regex anchored at both ends: ^ = start, $ = end
```

Cách **sai** (dù làm test xanh): `.first()`. Nó chỉ chọn "cái nào đứng trước", nên khi thứ tự trên trang đổi, test sẽ kiểm nhầm phần tử mà không ai biết.

## Đề bài

Dashboard có hai widget tên gần giống nhau: **"Sales Orders"** và **"Sales Orders Archive"**.

1. Chạy code có sẵn. Đọc log: lỗi gì, khớp mấy phần tử, là những phần tử nào?
2. Sửa locator `title` để chỉ khớp tiêu đề **"Sales Orders"**.
3. Giữ nguyên các bước còn lại (kiểm tra chữ, bấm Refresh).

## Kiểm tra ẩn

- Luật: vẫn dùng `getByText`, sửa bằng `exact: true` hoặc `/^Sales Orders$/`; không dùng `.first()/.last()/.nth()`.
- App ghi nhận nút Refresh đã được bấm (test chạy hết).
