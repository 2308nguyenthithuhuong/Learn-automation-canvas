# B4-01 — `toBeVisible` và `toHaveCount`: panel đã mở, có đúng 7 tab

Module B4 dùng mock-up **Order details**: một details panel thật bằng HTML, có tiêu đề là mã đơn, nhiều tab, bảng `th`/`td` và thẻ alert.

## Web-first assertion

**Assertion** là câu "tôi khẳng định rằng…". Trong Playwright có hai loại. Bài này dùng loại thứ nhất, **web-first assertion**: bạn đưa cho `expect` một **locator**, rồi `await` nó.

```ts
await expect(locator).toBeVisible();   // [B] phần tử đang hiển thị
await expect(locator).toHaveCount(3);  // [B] locator khớp đúng 3 phần tử
```

Web-first assertion **tự thử lại**. Playwright hỏi trang liên tục cho tới khi điều kiện đúng, hoặc tới khi hết **expect timeout** (5 giây trong project này). Nhờ vậy, panel hiện chậm 1 giây vẫn không làm test fail.

- `toBeVisible()`: phần tử có trong DOM, có kích thước, không bị `display:none` hay `visibility:hidden`.
- `toHaveCount(n)`: đếm số phần tử khớp locator. `toHaveCount(0)` nghĩa là "không còn phần tử nào".

> Quên `await` trước `expect(locator)` là lỗi rất hay gặp: assertion chưa chạy xong thì test đã đi tiếp.

## Cấu trúc tab của panel

```html
<div class="detail-tabs-area__tab">
  <span class="detail-tabs-area__tabs--title selected">Details</span>
  <span class="detail-tabs-area__tabs--title__truncated">Details</span>   <!-- nhãn rút gọn, bị ẩn -->
</div>
```

Mỗi tab có **hai** span: tên đầy đủ, và một **nhãn rút gọn** (`--title__truncated`) mà app chỉ dùng khi màn hình hẹp. Nhãn rút gọn bị ẩn nhưng **vẫn nằm trong DOM**.

## Đề bài

Starter đã có locator `tabs`, nhưng locator đó **sai một cách tinh vi**.

1. Mở trang. Khẳng định tiêu đề panel `.details-panel__header > span` **hiển thị** (`toBeVisible`).
2. Khẳng định panel có **đúng 7 tab** bằng `toHaveCount(7)`.
3. Chạy. Log sẽ báo `Received: 14`. Vì sao? Hãy sửa locator `tabs` để nó chỉ khớp tên đầy đủ của tab.

Gợi ý: `[class*="…"]` nghĩa là "class **chứa** chuỗi này". Còn `span.ten-class` khớp **đúng** class đó.

## Kiểm tra ẩn

- Luật: có `toBeVisible(` và `toHaveCount(7)`; không dùng `waitForTimeout`.
