# C4-05 — Đọc bộ lọc đang lưu mà không thay đổi gì

Trước khi thêm rule, spec thường cần **đọc** bộ lọc đang có. Ví dụ: rule mình định thêm đã có chưa? Có ai đổi bộ lọc chung không? Đọc thì phải **chỉ đọc**. Nút Save luôn gửi bộ lọc lên server, kể cả khi không có gì đổi, nên đó là một lần **ghi** lên trạng thái dùng chung.

Dialog Advanced Filter có một đặc điểm: phím **Escape** đóng cả dialog và **bỏ** mọi thay đổi chưa lưu. Khi chỉ đọc thì đó chính là cách đóng an toàn.

## Helper (`@utils/grid`)

| Helper | Làm gì |
|---|---|
| [C] `readFilterRules(page, grid)` | Mở bộ lọc, đọc mọi rule (property, operator, value hoặc các checkbox đang tick), **đóng bằng Escape**, trả về `FilterRule[]` |
| [C] `describeFilterRule(rule)` | Chuyển một rule thành câu dễ đọc: `Material Number Contains 1020`. Dùng trong log và thông điệp lỗi |

```ts
const rules = await readFilterRules(page, grid);
for (const rule of rules) console.log(`saved rule: ${describeFilterRule(rule)}`);
```

`FilterRule` là `{ property: string; operator?: string; value?: string | string[] }`, cũng là kiểu bạn truyền vào các helper lọc khác.

## Đề bài

Spec hiện tại đọc bộ lọc "bằng tay" rồi đóng dialog bằng **Save**. Test vẫn xanh, nhưng mỗi lần chạy nó **ghi** lên bộ lọc dùng chung.

1. Thay đoạn đó bằng `readFilterRules` + `describeFilterRule`.
2. In từng rule theo dạng `saved rule: <mô tả>`.
3. Giữ nguyên hai assertion: danh sách mô tả phải đúng bằng `['Material Number Contains 1020']`, và dialog đã đóng.

## Kiểm tra ẩn

- Không có lần lưu bộ lọc nào trong cả lần chạy.
- Bộ lọc trên server không đổi.
- Log có dòng `saved rule: Material Number Contains 1020`.
