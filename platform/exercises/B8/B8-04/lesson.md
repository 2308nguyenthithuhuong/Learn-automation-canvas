# B8-04 — `getComputedStyle`: đọc ý nghĩa nằm trong màu nền

Mock-up **Inventory projection** là bảng tồn kho dự kiến theo tuần. Mỗi ô là một con số, nhưng **ý nghĩa** của ô chỉ nằm ở **màu nền**, được giải thích bằng một **legend** (chú thích: ô màu nhỏ — *swatch* — kèm nhãn):

| Nhãn legend | Nghĩa |
|---|---|
| Frozen horizon | tuần đã "đóng băng", không được đổi kế hoạch (dù số âm vẫn tô màu này) |
| Below target | dưới mức tồn kho mục tiêu |
| Below zero | dự kiến âm kho |
| On target | ổn |

Không có class hay thuộc tính nào nói "ô này là Below zero": tên class đổi **mỗi lần tải trang**, còn màu đến từ stylesheet.

## Đọc màu đã tính

[B] `getComputedStyle(element)` (API của trình duyệt) trả về style **cuối cùng** trình duyệt đã tính cho phần tử, từ mọi nguồn. Màu luôn ở dạng chuẩn `rgb(r, g, b)`.

```ts
const colour = await page.locator('.badge').evaluate((el) => getComputedStyle(el).backgroundColor);
// 'rgb(214, 40, 40)'
```

- `element.style.backgroundColor` chỉ đọc style **inline** (`style="..."` trên thẻ) — ở đây nó rỗng.
- Đọc nhiều ô một lượt: `cells.evaluateAll((els) => els.map((el) => getComputedStyle(el).backgroundColor))`.

## Đừng viết cứng màu

Màu là quyết định của **theme** (bộ giao diện). Hôm nay "Below zero" là `rgb(241, 161, 161)`, mai đổi theme là màu khác, và mọi spec viết cứng màu cùng gãy. Cách bền: **lấy màu mẫu từ legend** trên chính trang đó, rồi so ô với màu mẫu.

## Đề bài

1. Đọc màu nền của swatch **Below zero**: `.legend-item` có chữ `Below zero` → `.legend-swatch`.
2. Đọc màu nền của mọi ô `td` ở hàng vật tư `102047` (`.projection tr[data-material="102047"] td`) trong một lần `evaluateAll`.
3. Ghép với tiêu đề cột (đã đọc sẵn vào `headers`, cùng thứ tự với các ô) để ra danh sách tuần có màu **Below zero**.
4. Test kiểm tra danh sách là `['W04', 'W07']`. (Chú ý: tuần W01 cũng âm nhưng nằm trong Frozen horizon.)

## Kiểm tra ẩn

- Luật: có `getComputedStyle(`, màu mẫu lấy từ legend; không viết cứng `rgb(...)`/`#...`; không dùng `el.style`.
- Bài chạy với một **theme khác** với màu ghi trong đề (`rgb(241, 161, 161)` là màu của theme mặc định).
