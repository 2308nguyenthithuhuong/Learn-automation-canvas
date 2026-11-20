# B2-06 — `filter({ hasText })` với regex có neo

Thường ta có sẵn một locator khớp **nhiều** phần tử (mọi tiêu đề, mọi hàng…) và muốn giữ lại đúng phần tử mình cần. [B] `locator.filter({ hasText })` làm việc đó: nó giữ những phần tử mà chữ bên trong khớp với `hasText`.

## Khái niệm

`hasText` nhận **chuỗi** hoặc **regex** (biểu thức chính quy):

| `hasText` | Khớp "Sales Orders"? | Khớp "Sales Orders Archive"? |
|---|---|---|
| `'Sales Orders'` (chuỗi: chứa, không phân biệt hoa thường) | có | **có** |
| `/Sales Orders/` (regex không neo: chứa) | có | **có** |
| `/^Sales Orders$/` (regex có neo) | có | không |

[A] Trong regex, `^` nghĩa là "bắt đầu chuỗi", `$` nghĩa là "kết thúc chuỗi". Có **neo** (anchor) hai đầu thì cả chuỗi phải khớp, không chỉ một đoạn. Nếu chữ có thể có khoảng trắng thừa, viết `/^\s*Sales Orders\s*$/`.

```ts
const cells = page.locator('td');
const delivered = cells.filter({ hasText: /^Delivered$/ });   // "Delivered" but not "Not Delivered"
console.log(`cell: ${await delivered.first().textContent()}`);
```

[B] `locator.textContent()` đọc chữ của **một** phần tử (cũng ở strict mode: khớp 2 phần tử là lỗi).

## Đề bài

1. `titles` là mọi `.widget-header__title` trên dashboard. Kiểm tra lọc **lỏng** `{ hasText: 'Sales Orders' }` khớp **2** tiêu đề (đã viết sẵn — đây là cái bẫy).
2. Sửa `salesOrders` để lọc bằng regex có neo, chỉ còn **1** tiêu đề.
3. In ra console: `` console.log(`title: ${await salesOrders.textContent()}`) ``.

## Kiểm tra ẩn

- Luật: có `.filter({ hasText: /^…` ; không dùng `exact` hay `.first()/.nth()`.
- Console có đúng dòng `title: Sales Orders`.
