---
id: pw-locator-or
title: locator.or(other) — chờ cái này HOẶC cái kia xuất hiện
cat: B
summary: Tạo locator khớp phần tử của một trong hai locator; dùng để chờ một trong hai trạng thái của màn hình rồi rẽ nhánh.
related: pw-is-visible, pw-to-be-visible, pw-locator, pw-strict-mode, pw-wait-for-response
---

## Là gì

Có màn hình kết thúc theo **hai cách hợp lệ**: menu có hành động, **hoặc** menu báo "No available actions"; lưới có dữ liệu, **hoặc** hiện "No rows". Bạn không biết trước cái nào, nhưng muốn **chờ đến khi một trong hai xuất hiện** rồi mới quyết định.

**`a.or(b)`** tạo locator khớp mọi phần tử của `a` **hoặc** của `b`. Kết hợp với `await expect(a.or(b)).toBeVisible()`, bạn chờ cho tới khi màn hình "ổn định" ở một trong hai trạng thái.

## Cú pháp

```ts
const either = locatorA.or(locatorB);
await expect(either).toBeVisible();          // chờ một trong hai hiện
const isA = await locatorA.isVisible();      // rồi hỏi: là cái nào? (không chờ)
```

## Ví dụ

```ts
async function openRowActions(page: Page): Promise<'actions' | 'empty'> {
  await page.getByRole('button', { name: 'Row actions' }).click();
  const markPrioritized = page.locator('#Action_mark_prioritized');
  const noActions = page.getByRole('heading', { name: 'No available actions' });

  await expect(markPrioritized.or(noActions)).toBeVisible();          // 1. chờ màn hình ổn định
  return (await markPrioritized.isVisible()) ? 'actions' : 'empty';   // 2. đọc trạng thái
}
```

Vì sao phải chờ bằng `or` trước? Nếu chỉ gọi `isVisible()` ngay sau `click()`, menu có thể chưa kịp mở: `isVisible()` trả `false` ngay lập tức, và code kết luận sai là "empty".

## Lỗi hay gặp

- **Cả hai cùng hiện** → `toBeVisible()` trên `a.or(b)` báo *strict mode violation* (2 phần tử). Đảm bảo hai trạng thái loại trừ nhau, hoặc dùng `.first()` một cách có chủ ý.
- **Dùng `isVisible()` mà không chờ trước**: `isVisible()` không chờ. Luôn `await expect(a.or(b)).toBeVisible()` trước.
- **Nhầm `or` với `filter`**: `or` là **hợp** (thêm phần tử), `filter` là **thu hẹp** (bớt phần tử). Muốn "dòng chứa cả A và B" thì dùng hai lần `filter`, không phải `or`.
- **Dùng `or` để che lỗi**: nếu chỉ một trạng thái là đúng theo yêu cầu, hãy assert trạng thái đó trực tiếp; `or` dành cho khi **cả hai** đều hợp lệ.
