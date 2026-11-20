# C3-02 — `rowDetailValues`: đọc cả panel trong một lượt

Một panel có hơn chục trường. Đọc từng trường bằng một lệnh riêng (`locator.nth(i).innerText()`…) có hai nhược điểm:

- **chậm**: mỗi lệnh là một vòng gọi giữa test và trình duyệt;
- **không nhất quán**: panel có thể bị tải lại giữa hai lần đọc, và bạn ghép giá trị của hai trạng thái khác nhau.

## [B] `locator.evaluateAll(fn)`: một lượt cho mọi phần tử

`evaluateAll` chạy `fn` **bên trong trình duyệt**, một lần, với mảng **mọi** phần tử khớp locator, rồi trả kết quả về test:

```ts
const pairs = await page.locator('.details-panel tr').evaluateAll((rows) =>
  rows.map((row) => [
    (row.querySelector('th')?.textContent ?? '').trim(),
    (row.querySelector('td')?.textContent ?? '').trim(),
  ]),
);
const fields = Object.fromEntries(pairs);   // [A] [['Quantity','259'], …] → { Quantity: '259', … }
```

Lưu ý quan trọng: `evaluateAll` **không chờ**. Nếu panel còn đang tải (chưa có `tr`), nó trả về mảng rỗng ngay lập tức. Vì vậy phải chờ trước: `await expect(rows.first()).toBeAttached()`.

Gợi ý: dùng `.trim().replace(/\s+/g, ' ')` để gom khoảng trắng thừa.

[C] `rowDetailValues(page)` trong `@utils/grid` làm đúng việc này và trả về `Record<string, string>` (object nhãn → giá trị). `rowDetailValue` ở C3-01 chỉ là `rowDetailValues(page)[label]` kèm lỗi rõ ràng.

## Đề bài

1. Viết `readPanelFields(page)`: chờ panel có dòng `tr`, rồi đọc cả panel trong **một** lượt `evaluateAll`.
2. Mở hàng 3 (SO-10004), gọi hàm của bạn, in ra `SO-10004 has <số trường> fields`.
3. Kiểm tra `Quantity` là `259`, và kết quả **bằng đúng** `rowDetailValues(page)`.

## Kiểm tra ẩn

- Có `evaluateAll`, không đọc từng dòng bằng `nth(i)`.
- Log có `SO-10004 has 11 fields`.
