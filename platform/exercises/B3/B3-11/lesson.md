# B3-11 — Tổng hợp: đăng nhập rồi lưu bộ lọc hai rule

Bài cuối module B3 (**mastery gate** — phải pass **2 lần liên tiếp**). Không có code mẫu từng dòng: bạn ghép lại mọi thao tác đã học.

## Ôn lại

| Việc | Lệnh | Bài |
|---|---|---|
| Điền ô thường | [B] `fill()` | B3-02 |
| Bấm nút theo tên | [B] `getByRole('button', { name, exact })` + `click()` | B3-01, B3-03 |
| Ô typeahead | [B] `pressSequentially()` rồi bấm option | B3-05, B3-06 |
| Multi-select | [B] `check()` + `toBeChecked()` | B3-07 |
| Nhiều phần tử giống nhau | [B] scope vào đúng `.rule-entry` (ví dụ `.last()` cho rule vừa thêm) | B2-08, B2-09 |

Với danh sách rule, `.last()` là chấp nhận được: rule **vừa thêm** luôn nằm cuối — thứ tự ở đây chính là ý nghĩa (xem B2-09).

## Đề bài

App mở ở trang đăng nhập; đăng nhập xong app tự chuyển sang màn **Filter**.

1. Đăng nhập `learner` / `practice@123` qua hai bước (Next → Login).
2. Chờ màn Filter hiện (heading **"Sales order filter"**), mở funnel **Advanced filter**.
3. Thêm rule 1: **Material Number** · **Contains** (mặc định) · `1020`.
4. Thêm rule 2: **Plant** · **Is** (mặc định) · tick **A301** và **C100**.
5. Bấm **Save**; kiểm tra modal đóng và `.filter-summary` có chữ `2 rules: Material Number Contains 1020; Plant Is A301, C100`.

Gợi ý: dùng `test.step('…', async () => { … })` để chia các bước — log sẽ cho biết bước nào fail.

## Kiểm tra ẩn

- Luật: có `pressSequentially(` và `.check(`; không `waitForTimeout`, không `[type=submit]`, không `page.goto('/filter')`.
- App ghi nhận `learner` đăng nhập; bộ lọc được lưu **đúng một lần** với **đúng 2 rule** như trên.
- Phải pass 2 lần liên tiếp.
