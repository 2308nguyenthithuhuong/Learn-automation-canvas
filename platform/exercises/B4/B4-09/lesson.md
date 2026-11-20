# B4-09 — `expect.soft`: báo tất cả chỗ sai trong một lần chạy

`expect` thường **dừng test** ngay ở assertion fail đầu tiên. So sánh 6 trường mà sai 2 trường thì bạn phải chạy 2 lần mới biết hết: chạy, sửa trường thứ nhất, chạy lại, mới thấy trường thứ hai.

[B] `expect.soft(...)` ghi lỗi lại rồi **cho test chạy tiếp**. Cuối test, Playwright báo **mọi** lỗi đã ghi, và test vẫn bị tính là **fail**.

```ts
await expect.soft(field('Plant')).toHaveText('A310');      // sai thì ghi lại, chạy tiếp
await expect.soft(field('Quantity')).toHaveText('250');    // vẫn được kiểm tra
```

Vẫn phải `await`, vì `expect.soft(locator)` cũng là web-first assertion và cũng tự chờ.

**Khi nào dùng:** khi các trường **độc lập** với nhau. Còn điều kiện tiên quyết (panel đã mở **đúng đơn**) thì dùng `expect` thường: nếu nó sai thì kiểm tra tiếp cũng vô nghĩa.

## Đọc một ô của bảng

Mỗi trường là một hàng `<tr><th>Plant</th><td>A310</td></tr>`. Starter có sẵn helper:

```ts
const field = (label: string) => page.locator('.details-section tr', { has: page.locator('th', { hasText: new RegExp(`^${label}$`) }) }).locator('td');
```

## Phiếu đơn hàng (nguồn sự thật)

| Trường | Giá trị đúng |
|---|---|
| Material Number | `102047` |
| Plant | `A310` |
| Quantity | `250` |
| Active Stage | `In Production` |
| Requested Date | `2026-12-04` |
| Confirmed Date | `2026-12-06` |

## Đề bài

Đồng nghiệp đã gõ dữ liệu mong đợi vào starter nhưng nhầm **2 chỗ**. Starter dùng `expect` thường, nên mỗi lần chạy chỉ thấy **một** chỗ sai.

1. Chạy starter. Log chỉ báo **một** lỗi.
2. Đổi 6 assertion so sánh trường thành `expect.soft`. Giữ `expect` thường cho mã đơn ở header (điều kiện tiên quyết).
3. Chạy lại. Lần này log liệt kê **cả 2** chỗ sai trong cùng một lần chạy.
4. Đối chiếu với phiếu đơn hàng ở trên, sửa cả 2 giá trị mong đợi, chạy cho xanh.

## Kiểm tra ẩn

- Luật: có ít nhất 6 `expect.soft(`.
- Test pass: cả 6 giá trị mong đợi đều khớp phiếu đơn hàng.
