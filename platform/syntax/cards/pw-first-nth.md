---
id: pw-first-nth
title: first() / last() / nth(i) — chọn phần tử theo vị trí
cat: B
summary: Lấy phần tử đầu, cuối hoặc thứ i (đếm từ 0) trong một locator nhiều phần tử.
related: pw-count, pw-filter, pw-strict-mode, pw-locator, array-literal
---

## Là gì

Khi locator khớp **nhiều** phần tử (ví dụ mọi dòng của bảng), đôi khi **vị trí** chính là điều bạn cần: "dòng đầu tiên phải là đơn mới nhất", "mục cuối của danh sách". Ba hàm này trả về một locator mới chỉ trỏ tới **một** phần tử:

- `first()`: phần tử đầu.
- `last()`: phần tử cuối.
- `nth(i)`: phần tử thứ `i`, **đếm từ 0** (giống chỉ số mảng). `nth(-1)` là phần tử cuối.

## Cú pháp

```ts
const rows = page.locator('tbody tr');
rows.first()    // = rows.nth(0)
rows.last()     // = rows.nth(-1)
rows.nth(2)     // phần tử THỨ BA
```

Không cần `await`: đây vẫn là locator. `await` đặt trước hành động hoặc assertion.

## Ví dụ

```ts
const rows = page.locator('tbody tr');
await expect(rows).toHaveCount(3);
await expect(rows.first()).toContainText('SO-10001');
await expect(rows.nth(1)).toContainText('SO-10002');
await expect(rows.last()).toContainText('SO-10003');
```

Duyệt mọi dòng bằng `count()` + `nth(i)`:

```ts
const n = await rows.count();
for (let i = 0; i < n; i++) {
  console.log(await rows.nth(i).innerText());
}
```

Đếm từ 0 — nhắc lại bằng một mảng (chạy được):

```ts try
const rows = ['SO-10001', 'SO-10002', 'SO-10003'];
console.log(rows[0]);                 // first()
console.log(rows[1]);                 // nth(1) → phần tử THỨ HAI
console.log(rows[rows.length - 1]);   // last()
console.log(rows.at(-1));             // nth(-1)
```

## Khi nào dùng / khi nào không

- **Dùng** khi thứ tự là yêu cầu cần kiểm tra (sắp xếp, phân trang), hoặc khi các phần tử giống hệt nhau và cái nào cũng được.
- **Không dùng** chỉ để làm im lỗi [strict mode violation](#/syntax/pw-strict-mode). Nếu bạn muốn "dòng của SO-10002", hãy [lọc theo chữ](#/syntax/pw-filter); thứ tự có thể đổi khi dữ liệu đổi.

## Lỗi hay gặp

- **Đếm từ 1**: `nth(1)` là phần tử **thứ hai**. Dòng đầu là `nth(0)`.
- **Gọi `nth` ngoài phạm vi**: `nth(5)` khi chỉ có 3 dòng → hành động chờ tới timeout vì không có phần tử. Kiểm tra `toHaveCount` trước.
- **Đọc vị trí khi danh sách chưa tải xong**: `rows.first()` lúc bảng mới có 1 dòng tạm (dòng "Loading…") sẽ trả dòng sai. Chờ dữ liệu bằng `await expect(rows).toHaveCount(3)` trước.
- **`first()` sau `filter`** vẫn hợp lệ, nhưng nếu filter đã ra đúng một phần tử thì không cần thêm.
