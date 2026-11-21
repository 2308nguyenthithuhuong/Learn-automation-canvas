---
id: pw-to-have-class
title: toHaveClass() — phần tử có mang class CSS này không
cat: B
summary: Web-first assertion kiểm tra thuộc tính class của phần tử; dùng regex để khớp một class trong nhiều class.
related: pw-to-have-text, pw-web-first-assertions, regexp, pw-css-selectors
---

## Là gì

**Class** là tên mà lập trình viên gắn vào phần tử HTML để tạo kiểu: `class="tab tab--selected"`. App thường dùng class để thể hiện **trạng thái**: tab đang chọn có class `selected`, hàng lỗi có class `error`. **`toHaveClass(x)`** kiểm tra thuộc tính `class` đó.

Điểm quan trọng: với **chuỗi**, `toHaveClass` so với **toàn bộ** thuộc tính class. Với **regex**, chỉ cần khớp một phần. Hầu như lúc nào bạn cũng muốn regex.

## Cú pháp

```ts
await expect(locator).toHaveClass(/selected/);                  // contains "selected"
await expect(locator).toHaveClass('tab tab--selected');         // the WHOLE attribute
await expect(locator).not.toHaveClass(/selected/);
```

## Ví dụ

```ts
const alertsTab = page.locator('span.detail-tabs-area__tabs--title', { hasText: /^Alerts$/ });
await alertsTab.click();
await expect(alertsTab, 'clicking Alerts did not open the tab').toHaveClass(/selected/);
```

Thử xem regex nào khớp chuỗi class (JavaScript thuần):

```ts try
const classAttr = 'detail-tabs-area__tabs--title detail-tabs-area__tabs--selected';
console.log(/selected/.test(classAttr));          // true
console.log(classAttr === 'selected');            // false → toHaveClass('selected') would fail
console.log(/(^|\s)selected(\s|$)/.test(classAttr)); // false: no class named exactly "selected"
```

## Lỗi hay gặp

- **`toHaveClass('selected')`** khi phần tử có nhiều class → fail, vì chuỗi phải bằng cả thuộc tính. Dùng `/selected/`.
- **Regex khớp nhầm**: `/selected/` cũng khớp `unselected`. Nếu app có cả hai, viết chặt hơn, ví dụ `/--selected\b/`.
- **Kiểm tra class khi có cách tốt hơn**: checkbox dùng `toBeChecked`, nút khoá dùng `toBeDisabled`. Class chỉ là cách vẽ, có thể đổi khi giao diện đổi.
