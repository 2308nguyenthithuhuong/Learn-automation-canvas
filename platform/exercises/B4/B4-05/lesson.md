# B4-05 — Đọc giá trị: `innerText`, `textContent`, `allInnerTexts`

Đôi khi ta cần **lấy giá trị ra** để in log, tính toán hoặc so sánh với một mảng. Playwright có các lệnh đọc:

| [B] Lệnh | Trả về | Có chờ không? |
|---|---|---|
| `locator.innerText()` | chữ **người dùng nhìn thấy**, theo bố cục (có xuống dòng) | chờ **một** phần tử xuất hiện |
| `locator.textContent()` | **toàn bộ** chữ trong DOM, kể cả phần bị ẩn, không chèn xuống dòng | chờ một phần tử xuất hiện |
| `locator.allInnerTexts()` | mảng `string[]`, mỗi phần tử khớp cho một chuỗi | **không chờ**: đọc ngay những gì đang có |
| `locator.inputValue()` | giá trị của ô nhập | chờ một phần tử |

```ts
await expect(tabs).toHaveCount(7);          // chờ trước, bằng web-first assertion
const names = await tabs.allInnerTexts();   // rồi mới đọc
console.log('tabs:', JSON.stringify(names));
```

`allInnerTexts()` không chờ. Panel bài này mất khoảng 0,8 giây mới vẽ. Đọc ngay sau `goto` thì sẽ được mảng **rỗng** `[]`.

## Đề bài

1. Chờ đủ 7 tab (`span.detail-tabs-area__tabs--title`) bằng `toHaveCount(7)`.
2. Đọc tên các tab bằng `allInnerTexts()`, rồi in đúng dạng: `console.log('tabs:', JSON.stringify(names))`.
3. Đọc mã đơn ở `.details-panel__header > span` bằng `innerText()`, rồi in: `console.log('order:', key)`.
4. Đọc **cả thanh tab** `.detail-tabs-area__tabs` bằng `textContent()` và bằng `innerText()`. In cả hai:
   `console.log('textContent:', bar)` và `console.log('innerText:', visible)`.
5. Xem log. Vì sao `textContent` có `DetailsDetailsAlertsAlerts…Linked…`? (Gợi ý: nhãn rút gọn ở B4-01.)

## Kiểm tra ẩn

- Luật: có `allInnerTexts()`, `innerText()`, `textContent()`.
- Log có: `tabs: ["Details","Alerts","Comments","Changelog","Timeline","Linked Orders","Attachments"]`, `order: SO-10042`, và dòng `textContent:` chứa cả các nhãn rút gọn.
