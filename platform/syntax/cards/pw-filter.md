---
id: pw-filter
title: locator.filter({ hasText, has }) — giữ lại phần tử thoả điều kiện
cat: B
summary: Thu hẹp một locator nhiều phần tử: chỉ giữ phần tử chứa đoạn chữ (hasText) hoặc chứa một phần tử con (has).
related: pw-locator, pw-first-nth, pw-strict-mode, pw-get-by-role, regexp, array-filter
---

## Là gì

Thường bạn tìm được **cả nhóm** phần tử (mọi dòng của bảng, mọi widget trên dashboard) rồi cần **đúng một cái**: "dòng của đơn SO-10002", "widget có tiêu đề *Sales Orders Archive*". **`filter`** giữ lại những phần tử thoả điều kiện, giống [`array.filter`](#/syntax/array-filter) nhưng trên trang web.

- **`hasText`**: phần tử có chứa đoạn chữ này (ở bất kỳ đâu bên trong).
- **`has`**: phần tử có chứa **một phần tử con** khớp locator này.
- Ngược lại: `hasNotText`, `hasNot`.

## Cú pháp

```ts
rows.filter({ hasText: 'SO-10002' })              // chứa chữ (một phần, không phân biệt hoa thường)
rows.filter({ hasText: /^Is$/ })                  // regex: chặt hơn
widgets.filter({ has: page.locator('.title') })   // chứa phần tử con
rows.filter({ hasNotText: 'Archived' })           // KHÔNG chứa chữ
page.locator('tr', { has, hasText })              // viết tắt: lọc ngay khi tạo locator
```

Locator đặt trong `has` được tìm **bên trong** từng phần tử đang lọc. Nó nên được tạo từ `page` (không phải từ chính scope đang lọc).

## Ví dụ

```ts
const rows = page.locator('tr.row');
await rows.filter({ hasText: 'SO-10002' }).dblclick();   // đúng dòng SO-10002
```

Chọn mục menu tên đúng là "Is" (không khớp "Is not", "Is empty"):

```ts
await rule.locator('.dropdown-item').filter({ hasText: /^Is$/ }).click();
```

Chọn widget theo tiêu đề, dùng `has` lồng `filter`:

```ts
const archive = page.locator('app-widget-container').filter({
  has: page.locator('.widget-header__title').filter({ hasText: /^\s*Sales Orders Archive\s*$/ }),
});
await archive.getByRole('button', { name: 'Advanced filter' }).click();
```

Dạng viết tắt `locator('tr', { has })` — đọc một ô theo tiêu đề dòng:

```ts
const row = page.locator('.details-section tr', { has: page.locator('th', { hasText: /^Incoterms$/ }) });
await expect(row.locator('td')).toHaveText('FCA');
```

Vì sao cần regex neo? So khớp `hasText` dạng chuỗi là "chứa". Thử:

```ts try
const titles = ['Sales Orders', 'Sales Orders Archive'];
console.log(titles.filter((t) => t.toLowerCase().includes('sales orders')));  // cả hai
console.log(titles.filter((t) => /^\s*Sales Orders Archive\s*$/.test(t)));    // chỉ Archive
console.log(['Is', 'Is not', 'Is empty'].filter((t) => /^Is$/.test(t)));      // ['Is']
```

## Lỗi hay gặp

- **`hasText: 'Sales Orders'` khớp cả "Sales Orders Archive"** → vẫn 2 phần tử. Dùng regex có `^...$`.
- **`has` dùng locator của scope khác**: `rows.filter({ has: otherWidget.locator('td') })` không bao giờ khớp. Tạo locator con từ `page`: `has: page.locator('td', { hasText: 'Open' })`.
- **Lọc ở mức quá thấp**: lọc `td` theo chữ rồi bấm thì bấm vào ô, không phải dòng. Lọc **dòng** (`tr`) theo chữ, rồi thao tác trên dòng.
- **Nhầm `hasText` với "toàn bộ chữ bằng"**: `hasText` không bao giờ là so sánh bằng nếu bạn đưa chuỗi; muốn bằng thì dùng regex neo.
- **Quên rằng filter vẫn có thể ra nhiều phần tử**: nếu hai dòng cùng chứa "SO-1000" thì vẫn *strict mode violation*. Dùng giá trị duy nhất.
