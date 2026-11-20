# B2-02 — Attribute selector `[id^=…]` và `:visible`

Nhiều app đặt id theo một **quy ước tiền tố**, ví dụ mọi nút thao tác có id `Action_<tên>`. Khi đó ta tìm "cả họ" nút mà không cần biết tên từng nút.

## Khái niệm

**Attribute selector** (chọn theo thuộc tính HTML) trong CSS:

| Selector | Nghĩa |
|---|---|
| `[id="Action_export"]` | id **bằng** đúng giá trị |
| `[id^="Action_"]` | id **bắt đầu** bằng `Action_` |
| `[id$="_reset"]` | id **kết thúc** bằng `_reset` |
| `[id*="admin"]` | id **chứa** `admin` |

Trang có thể chứa phần tử **bị ẩn** (`display:none`) — chúng vẫn nằm trong DOM nên CSS thường vẫn khớp. [B] Playwright bổ sung pseudo-class `:visible` để chỉ giữ phần tử đang hiển thị:

```ts
const links = page.locator('a[href^="/"]:visible');
console.log(await links.allInnerTexts());   // ['Home', 'Dashboard', ...]
```

[B] `locator.allInnerTexts()` trả về mảng chữ hiển thị của **mọi** phần tử khớp. Lệnh này **không chờ**, đọc ngay lúc gọi — nên hãy `expect` trước để chắc trang đã vẽ xong.

## Đề bài

Thanh công cụ dashboard có các nút id `Action_…`, trong đó **một nút bị ẩn** (nút quản trị "Reset all").

1. Sửa locator `actions` để khớp mọi phần tử có id bắt đầu bằng `Action_` **và** đang hiển thị.
2. Kiểm tra nó khớp đúng **2** nút (đã viết sẵn).
3. In ra console nhãn của chúng (đã viết sẵn).

Thử bỏ `:visible` đi xem `toHaveCount(2)` báo lỗi thế nào: log cho biết locator thực tế khớp bao nhiêu phần tử.

## Kiểm tra ẩn

- Luật: có `[id^=` và `:visible`; không viết cứng `#Action_export`/`#Action_refresh`.
- Output console chứa `Export` và `Refresh`, không chứa `Reset all`.
