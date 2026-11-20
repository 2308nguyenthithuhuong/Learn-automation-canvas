# B6-08 — Danh sách noise: tự viết `significant()`

Fixture `problems` (B6-06) nghe **mọi** lời phàn nàn của trang. Nhưng app thật luôn có những lỗi vô hại: một script phân tích không tải được, một cảnh báo layout của trình duyệt, một endpoint phụ ai cũng biết là hỏng. Nếu test fail vì chúng, sẽ không ai tin test nữa. Nếu bỏ qua **tất cả**, test không bắt được bug thật.

Cách làm của các bộ test doanh nghiệp thật: một **danh sách noise đã biết**, mỗi mục là một regex hẹp, kèm **comment lý do**; và một hàm `significant()` lọc bỏ những gì khớp danh sách.

## Khái niệm

- [A] `const IGNORED: RegExp[] = [ /^.../, ... ]`: mảng regex (A3). Dùng `^` và `$` để neo, càng hẹp càng tốt.
- [A] `entries.filter((e) => !IGNORED.some((p) => p.test(e)))`: giữ lại mục **không** khớp regex nào.
- [C] Kết thúc test bằng `expect(significant(problems.consoleErrors)).toEqual([])`: "trang không có lỗi đáng kể nào".
- Quy tắc vàng:
  - Mỗi regex **một comment**: noise đó là gì, vì sao vô hại. (Nền tảng không kiểm tra được comment, nhưng người review code thật sẽ kiểm tra.)
  - **Không bao giờ** có regex bắt-tất-cả (`/.*/`) hay quá rộng (`/500/`, `/error/i`).
  - Lỗi `pageerror` (lỗi không ai bắt) gần như không bao giờ là noise.
  - Lọc ở nơi có nhiều thông tin nhất: request hỏng có URL trong `failedResponses`, nên lọc đúng URL đã biết ở đó.

## Đề bài

Ở bài này, **Noisy page** ghi một lỗi thật (`REAL_ERROR`) giữa nhiều lỗi vô hại. Fixture `problems` lấy từ `@fixtures`, nhưng `significant()` thì bạn **tự viết** trong file.

1. Chạy starter một lần, đọc dòng `all console errors:` trong output.
2. Bổ sung `IGNORED`: một regex hẹp, có comment, cho từng noise còn lại. Có cả noise trong `failedResponses` (request `/api/broken` luôn trả 500).
3. Viết `significant()`.
4. Không sửa các assertion: sau khi lọc, console chỉ còn `REAL_ERROR`, page error chỉ còn `CRASH`, không còn request hỏng nào.

## Kiểm tra ẩn

- Luật: tự viết `significant`; không import `significant` của kit; không có regex `/.*/`; các assertion `toEqual([REAL_ERROR])`, `toEqual([CRASH])` vẫn còn — tức là lỗi thật **vẫn bị bắt**.
- App ghi nhận trang mở ở chế độ có lỗi thật, và nút Trigger crash đã được bấm.
