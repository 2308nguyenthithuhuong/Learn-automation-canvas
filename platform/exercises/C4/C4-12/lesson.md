# C4-12 — dismissOpenDialogs: modal còn mở chặn mọi click

Một **modal** (hộp thoại nổi) của Ops app nằm trên một lớp **nền phủ kín trang** (`.backdrop`). Khi modal còn mở, mọi click vào phần còn lại của trang đều rơi vào lớp nền. Playwright báo lỗi kiểu:

```
<div class="backdrop">…</div> intercepts pointer events
```

Trong các bộ test thật, chuyện này hay xảy ra **sau một bước fail**. Bước đó mở một dialog rồi dừng giữa chừng. Bước dọn dẹp tiếp theo (hoặc test tiếp theo dùng chung page) không click được gì, và lỗi hiện ra **ở bước sau** chứ không ở bước gây ra nó. Rất khó đọc.

## Helper (`@utils/grid`)

| Helper | Làm gì |
|---|---|
| [C] `dismissOpenDialogs(page)` | Bấm nút đóng (`✕`) của modal **trên cùng**, lặp tối đa 4 lần (modal có thể chồng lên nhau). **Không bao giờ throw**, nên an toàn để gọi ở đầu mọi bước dọn dẹp |
| [C] `clickUntilNavigated(page, link, url)` | Click link cho tới khi URL khớp `url` (cú click đầu ngay sau khi app khởi động có thể bị nuốt) |

Bạn đã dùng nó gián tiếp: `openDashboardGrid` và `restore()` của `narrowToRow` đều gọi `dismissOpenDialogs` ở bước đầu.

> Đừng "sửa" bằng `click({ force: true })`. Force bỏ qua kiểm tra bị che, nhưng cú click vẫn rơi vào lớp nền, nên link không được bấm. Lỗi chỉ trở nên khó hiểu hơn.

## Đề bài

1. Chạy spec và đọc log của bước "open Admin → Users": cái gì đang chặn cú click?
2. Đầu bước đó, đóng mọi dialog còn mở bằng `dismissOpenDialogs(page)`, rồi kiểm tra không còn `modal-container` nào.
3. Giữ nguyên bước đầu (nó mô phỏng một bước để quên dialog).

## Kiểm tra ẩn

- Bước mở action menu vẫn còn.
- Không tự bấm Escape / nút đóng, không dùng `force: true`, không né bằng `page.goto`.
