# C4-06 — Debug: setGridFilter xoá mất bộ lọc của đội khác

Bài debug này khác thường: **test xanh**, nhưng kiểm tra ẩn vẫn đỏ. Bug không nằm ở chỗ assertion sai. Bug là **tác dụng phụ** (side effect): spec làm hỏng một thứ của người khác.

## [C] `setGridFilter(page, grid, rules)` (`@utils/grid`)

Helper này mở Advanced Filter, **xoá mọi rule**, thêm đúng các `rules` bạn đưa, rồi lưu. Nói cách khác, nó **thay thế** bộ lọc. Bộ lọc lưu trên server và dùng chung, nên rule `Material Number Contains 1020` của đội khác cũng bị xoá.

Spec trong editor còn làm tệ hơn ở bước dọn dẹp: `setGridFilter(page, grid, [])`. Nó để lại bộ lọc **rỗng**, tức là "sạch" theo nghĩa sai. Dọn dẹp đúng là trả về **đúng như lúc gặp**.

## Cách sửa bằng cơ chế thô

```ts
const before = await readFilterRules(page, grid);              // nhớ lại bộ lọc đang có
try {
  await setGridFilter(page, grid, [...before, mine]);           // giữ rule cũ, thêm rule của mình
  // ... kiểm tra ...
} finally {
  await restoreQuietly(() => setGridFilter(page, grid, before), 'the Sales Order Items filter');
}
```

- `readFilterRules` (C4-05) trả về `FilterRule[]` theo đúng dạng `setGridFilter` nhận, nên có thể đưa thẳng vào lại.
- [C] `restoreQuietly(fn, what)` (`@fixtures`) chạy việc dọn dẹp. Nếu dọn dẹp lỗi, nó chỉ in cảnh báo và **không che mất** lỗi thật đã đẩy test vào `finally`.

(Bài sau có helper làm việc này gọn hơn. Ở đây bạn tự viết để hiểu nó làm gì.)

## Đề bài

1. Chạy spec: test xanh. Xem phần **Kiểm tra ẩn** để thấy cái gì đỏ.
2. Sửa spec để:
   - lúc thu hẹp tới `SO-10002`, rule chung vẫn còn trong bộ lọc;
   - trong `finally`, bộ lọc được trả về **đúng** như trước test.
3. Giữ nguyên bước kiểm tra customer `Contoso`.

## Kiểm tra ẩn

- Bộ lọc đã lưu khi thu hẹp gồm cả `Material Number Contains 1020` lẫn `Sales Order Number Contains SO-10002`.
- Sau test, bộ lọc trên server đúng bằng bộ lọc ban đầu (server giữ bản gốc để so sánh).
