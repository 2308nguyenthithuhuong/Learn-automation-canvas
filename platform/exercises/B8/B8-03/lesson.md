# B8-03 — `locator.evaluateAll`: đọc cả bảng trong một lượt

Bảng **Feed info** ở trang Live feed có dạng "nhãn → giá trị":

```html
<table aria-label="Feed info">
  <tr><th>Feed</th><td>orders</td></tr>
  <tr><th>Filter</th><td>stage eq 'In Transit'</td></tr>
  ...
</table>
```

Đọc từng ô bằng `locator.textContent()` thì mỗi ô là **một lượt hỏi-đáp** giữa Node và trình duyệt. Với bảng lớn, chậm và dễ đọc phải trạng thái lẫn lộn (ô này đọc trước khi trang đổi, ô kia đọc sau).

[B] `locator.evaluateAll(fn)` tìm **mọi** phần tử khớp locator rồi gọi `fn(elements)` **một lần** trong trình duyệt. `elements` là mảng phần tử DOM thật, nên dùng được `querySelector`, `textContent`…

```ts
const pairs = await page.locator('dl.summary > div').evaluateAll((items) =>
  items.map((item) => [item.querySelector('dt')?.textContent?.trim() ?? '', item.querySelector('dd')?.textContent?.trim() ?? '']),
);
const summary = Object.fromEntries(pairs);   // [A] [['Owner', 'Ann'], ...] → { Owner: 'Ann', ... }
```

- Hàm chạy trong trình duyệt, nên `textContent` ở đây là **thuộc tính** của phần tử DOM, không phải lệnh `locator.textContent()` của Playwright.
- Kết quả trả về Node phải serialize được: trả mảng/object chuỗi, **đừng** trả phần tử DOM.
- `evaluateAll` **không chờ**: nếu chưa có phần tử nào, `fn` nhận mảng rỗng. Hãy chờ trạng thái bạn cần bằng một web-first assertion trước.

## Đề bài

1. Chờ ô **Status** của bảng Feed info là `Complete` (đã viết sẵn).
2. Đọc mọi hàng `tr` của bảng bằng **một** lần `evaluateAll`, thành object `{ nhãn th: giá trị td }` (nhớ `trim()`).
3. Test (đã viết sẵn) so sánh object với giá trị mong đợi; riêng `Rows` phải bằng số hàng đang hiện trong bảng Orders.

## Kiểm tra ẩn

- Luật: có `evaluateAll(`; không dùng `.nth(`, `allTextContents`/`allInnerTexts`, hay `locator.textContent()`.
- Số đơn hàng của app trong bài này khác các bài khác: đừng viết cứng `Rows`.
