# C3-09 — `totalRowCount`: số 0 đáng ngờ

Canvas chỉ vẽ 8 hàng một lúc, nên đếm pixel không cho biết grid có **tổng cộng** bao nhiêu hàng. Grid widget có thanh phân trang `.pagination__info` ghi `Row 1 - 8 out of 24`. Đây là DOM thật, đọc được.

## [C] `totalRowCount(page, scope)`

```ts
export async function totalRowCount(page: Page, scope?: Locator): Promise<number> {
  const bar = (scope ?? page).locator('.pagination__info');
  if (!(await bar.count())) return 0;                                       // không có thanh → 0
  return Number(/out of (\d+)/.exec(await bar.first().innerText())?.[1] ?? 0);   // chưa có chữ → 0
}
```

Nó **không chờ**, và trả `0` trong ít nhất ba trường hợp rất khác nhau:

| Trường hợp | Kết quả |
|---|---|
| Grid thật sự rỗng (`out of 0`) | 0 |
| Grid **còn đang tải**: thanh phân trang có nhưng chưa có chữ | 0 |
| Bảng **không có** thanh phân trang (ví dụ bảng Users ở Admin) | 0 |

Một assertion như `expect(await totalRowCount(page, grid)).toBe(0)` ("không còn đơn nào") có thể **pass sai** chỉ vì đọc quá sớm. Số 0 từ một helper không chờ là số **đáng ngờ**.

## Bản chặt hơn

- Chờ widget hiện ra.
- Không có thanh phân trang thì **throw** với thông điệp nói rõ: bảng này không có phân trang, hãy đếm cách khác (C3-10).
- Có thanh thì chờ tới khi nó **có số**: `await expect(bar).toContainText(/out of \d+/)`, rồi mới đọc.

```ts
const total = Number(/out of (\d+)/.exec(text)?.[1]);   // [A] RegExp.exec → nhóm bắt (\d+)
```

## Đề bài

Ở bài này feed của grid đến trễ 1,5 giây. File mẫu dùng `totalRowCount` ngay khi mở app.

1. Viết `paginationTotal(scope)` theo ba ý trên.
2. Test 1: grid `SO` có **24** đơn.
3. Test 2: bảng `Users` (trang `/ops/admin/users`) không có phân trang, nên `paginationTotal` phải **throw** với thông điệp chứa `no pagination`.

## Kiểm tra ẩn

- Cả 2 test chạy và pass; không import `totalRowCount`; không `waitForTimeout`.
