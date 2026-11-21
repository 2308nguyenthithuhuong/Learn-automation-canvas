---
id: pw-strict-mode
title: strict mode violation — locator khớp nhiều hơn một phần tử
cat: B
summary: Lỗi Playwright báo khi một hành động hoặc assertion cần đúng một phần tử nhưng locator khớp nhiều; đọc danh sách trong log để thu hẹp locator.
related: pw-get-by-role, pw-get-by-text, pw-filter, pw-first-nth, pw-locator, pw-reading-errors
---

## Là gì

Khi bạn bảo Playwright "bấm vào nút *Refresh*", nó phải biết **chính xác một** nút. Nếu locator khớp 2, 3 phần tử, Playwright **không đoán** mà dừng lại với lỗi **strict mode violation** ("vi phạm chế độ nghiêm ngặt"). Đây là một tính năng bảo vệ: bấm nhầm nút của widget khác còn tệ hơn là báo lỗi.

Áp dụng cho các hành động (`click`, `fill`, `check`, `hover`…) và assertion trên một phần tử (`toHaveText`, `toBeVisible`…). **Không** áp dụng cho các hàm làm việc với nhiều phần tử: `count()`, `toHaveCount()`, `allInnerTexts()`, `first()`, `nth()`.

## Cú pháp

Thông báo lỗi trông như sau:

```ts
// Error: locator.click: Error: strict mode violation: getByText('Sales Orders') resolved to 2 elements:
//     1) <span class="widget-header__title">Sales Orders</span> aka getByText('Sales Orders', { exact: true })
//     2) <span class="widget-header__title">Sales Orders Archive</span> aka getByText('Sales Orders Archive')
```

Đọc nó thế nào:
- **`resolved to 2 elements`**: locator khớp 2 phần tử.
- Mỗi dòng là một phần tử, kèm gợi ý **`aka ...`** — một locator Playwright đề xuất để chỉ đúng phần tử đó. Thường copy được ngay.

## Ví dụ — các cách sửa

```ts
// 1. Khớp chính xác tên
page.getByText('Sales Orders', { exact: true });
page.getByRole('button', { name: 'Login', exact: true });

// 2. Khoanh vùng trước (scope)
page.getByRole('dialog', { name: 'Advanced Filter' }).getByRole('button', { name: 'Save' });

// 3. Lọc theo nội dung
page.locator('tr.row').filter({ hasText: 'SO-10002' });

// 4. Chọn theo vị trí — chỉ khi thứ tự CÓ ý nghĩa
page.locator('tr.row').first();
```

## Lỗi hay gặp

- **Sửa bằng `.first()` cho xong**: lỗi biến mất nhưng test có thể đang bấm nhầm phần tử, và sẽ "xanh" sai. Chỉ dùng `first()/nth()` khi thứ tự là điều bạn thật sự muốn kiểm tra. Ưu tiên exact, scope, filter.
- **Nghĩ rằng lỗi là do trang chưa tải**: không, strict mode violation nghĩa là trang có **quá nhiều** phần tử khớp, không phải quá ít. Chờ thêm không giúp gì.
- **Bỏ qua danh sách trong log**: danh sách cho biết chính xác các phần tử bị khớp và gợi ý locator. Đọc nó trước khi sửa.
- **Test lúc pass lúc fail**: có thể phần tử thứ hai chỉ xuất hiện đôi khi (một toast, một menu). Locator càng cụ thể thì càng ổn định.
