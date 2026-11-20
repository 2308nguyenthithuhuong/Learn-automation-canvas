# B2-01 — CSS selector: tag, class và id

App "Mini Ops" **không có `data-testid`** ở đâu cả, giống rất nhiều ứng dụng doanh nghiệp thật. Vì vậy ta phải tìm phần tử bằng những gì DOM (cây HTML của trang) đang có sẵn: tên tag, class, id.

## Khái niệm

[B] `page.locator(selector)` nhận một **CSS selector** (cú pháp chọn phần tử của CSS) và trả về một **Locator** — một "cách tìm" phần tử. Locator **chưa tìm gì cả** khi được tạo; nó chỉ tìm khi bạn hành động (`click`) hoặc kiểm tra (`expect`).

| Selector | Khớp với | Ví dụ |
|---|---|---|
| `tag` | phần tử có tên tag đó | `app-widget-container` |
| `.class` | phần tử có class đó | `.pagination__info` |
| `#id` | phần tử có id đó | `#Action_refresh` |
| `tag.class` | ghép cả hai | `button.btn` |

```ts
const buttons = page.locator('button.btn');          // every <button class="btn ...">
await expect(buttons.first()).toBeVisible();
await page.locator('#Action_refresh').click();        // an id is unique on the page
```

[B] `expect(locator).toHaveCount(n)` chờ (tối đa 5 giây) cho tới khi locator khớp **đúng n** phần tử.

> Tag `app-widget-container` là một *custom element* (thẻ do framework của app tự đặt tên). Với CSS, nó cũng chỉ là một tên tag như `div`.

## Đề bài

Mở dashboard (`page.goto('/')`), rồi:

1. Tìm mọi widget bằng tag `app-widget-container` và kiểm tra có **3** widget.
2. Tìm mọi dòng phân trang bằng class `.pagination__info` và kiểm tra có **3** dòng.
3. Bấm nút Export bằng id `#Action_export`.

Chỉ dùng `page.locator(...)` — chưa dùng `getByRole`/`getByText` ở bài này.

## Kiểm tra ẩn

- Luật: phải có ba selector `app-widget-container`, `.pagination__info`, `#Action_export`.
- App ghi nhận nút Export được bấm đúng một lần.
