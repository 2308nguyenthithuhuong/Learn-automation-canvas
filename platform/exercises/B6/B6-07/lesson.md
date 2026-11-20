# B6-07 — Override fixture có sẵn: `context` với init script

Ở B6-06 bạn **thêm** một fixture mới. Bạn cũng **thay** được một fixture Playwright đã có, như `page` hay `context`, để mọi test nhận một phiên bản đã được chuẩn bị thêm.

## Khái niệm

- [B] `context` là fixture BrowserContext (một "hồ sơ trình duyệt" riêng: cookie, localStorage riêng) của test. `page` được mở trong `context` đó.
- Override: trong `base.extend`, khai báo lại `context` và nhận **chính nó** làm tham số:

  ```ts
  const test = base.extend({
    context: async ({ context }, use) => {
      // ... prepare the original context ...
      await use(context);
    },
  });
  ```

  `{ context }` bên trong là bản gốc; `use(context)` giao bản đã chuẩn bị cho test (và cho `page`, vì `page` được tạo từ `context`).
- [B] `context.addInitScript(fn)`: `fn` chạy trong **mỗi trang** của context, **mỗi lần** trang tải tài liệu mới, **trước** mọi script của app. Nó đặt sẵn được những thứ app đọc lúc khởi động: localStorage, cờ trên `window`… Lưu ý: `fn` chạy trong trình duyệt, không dùng được biến của Node (xem B8).
- Ở đây ta mở rộng `test` của `@fixtures` (đã có `problems`), không phải `@playwright/test`: các fixture xếp chồng lên nhau được.

## Đề bài

Ở bài này, trang **Noisy page** mở một **Welcome tour** phủ kín màn hình, trừ khi localStorage có `mini-ops.tourSeen = '1'`. Khi tour còn đó, mọi cú click đều bị lớp phủ chặn: starter fail với `locator.click: Timeout 5000ms exceeded` và log ghi `<div class="tour-overlay"> intercepts pointer events`.

1. Override `context` trong `base.extend` để chèn init script đặt `mini-ops.tourSeen` thành `'1'`.
2. Không sửa hai test: cả hai phải chạy được mà tour không bao giờ hiện.

Không bấm "Skip tour", không dùng `{ force: true }`.

## Kiểm tra ẩn

- Tour không hiện lần nào trong cả hai test.
- App ghi nhận SO-20003 được mở và một ghi chú được thêm.
