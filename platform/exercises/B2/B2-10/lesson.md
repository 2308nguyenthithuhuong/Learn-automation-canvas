# B2-10 — `locator.or()`: menu có hai trạng thái

Nút **"Row actions"** mở một menu. Tuỳ dữ liệu và quyền của người dùng, menu đó có **hai** trạng thái:

- có action: nút `#Action_mark_prioritized`, `#Action_add_comment`;
- không có action: heading **"No available actions"**.

Thêm một khó khăn: menu mở ra **trống** rồi khoảng 400 ms sau mới có nội dung (nội dung được tải "lười" — lazy load).

## Khái niệm

Câu hỏi `await x.isVisible()` được trả lời **ngay lập tức**, không chờ. Hỏi ngay sau khi bấm nút thì cả hai trạng thái đều "chưa hiện" → code kết luận sai.

[B] `a.or(b)` tạo một locator khớp **a hoặc b**. Kết hợp với `expect(...).toBeVisible()` (vốn **có chờ**), ta chờ cho tới khi **một trong hai** trạng thái xuất hiện, rồi mới hỏi đó là trạng thái nào:

```ts
const result = page.getByText('Saved').or(page.getByRole('alert'));
await expect(result).toBeVisible();                       // waits for either one
if (await page.getByRole('alert').isVisible()) {
  console.log('save failed');
}
```

[B] `locator.isVisible()` trả `true`/`false` ngay lúc gọi — chỉ dùng **sau khi** đã chờ trang ổn định.

> Nếu cả `a` và `b` cùng hiện, `a.or(b)` khớp 2 phần tử và `toBeVisible()` báo strict mode violation. Ở đây hai trạng thái loại trừ nhau nên không sao.

## Đề bài

File có **hai test** dùng chung hàm `openRowActions(page)`:

- test 1 mở `/` (menu có action) → hàm phải trả `'actions'`, rồi test bấm "Mark as prioritized";
- test 2 mở `/?noActions=true` (menu trống) → hàm phải trả `'empty'`.

Hàm có sẵn đang hỏi `isVisible()` ngay sau khi bấm nút nên luôn trả `'empty'`. Sửa hàm: chờ `markPrioritized.or(noActions)` hiển thị trước khi quyết định. Giữ nguyên dòng `console.log`.

## Kiểm tra ẩn

- Luật: có `.or(`; không dùng `waitForTimeout`.
- Cả hai test chạy; console in `menu: actions` và `menu: empty`.
- "Mark as prioritized" được bấm đúng một lần.
