# A3-02 — `filter`, `find` và `includes`

Sau khi đọc danh sách alert của một đơn hàng từ màn hình, test thường phải hỏi: "những alert mức High là gì?", "có alert `LATE` không, nội dung của nó ra sao?". Ba lệnh dưới đây trả lời gọn những câu đó.

- [A] `list.filter(fn)` — mảng **mới** chỉ gồm các phần tử mà `fn` trả `true`. Không có phần tử nào → `[]`.
- [A] `list.find(fn)` — phần tử **đầu tiên** mà `fn` trả `true`, hoặc `undefined`.
- [A] `list.includes(x)` — `true` nếu `x` có trong `list` (so bằng `===`).

`fn` ở đây là một **predicate**: hàm nhận một phần tử và trả về `boolean`.

```ts
type Alert = { code: string; severity: 'High' | 'Medium' | 'Low'; message: string };

const high = alerts.filter((a) => a.severity === 'High');
const late = alerts.find((a) => a.code === 'LATE');      // Alert | undefined
late?.message;     // ?. sẽ học ở A3-06; tạm hiểu: "nếu late có giá trị thì đọc message"

const watched = ['LATE', 'DUE-SOON'];
watched.includes('LATE');        // true
watched.includes('late');        // false — phân biệt hoa thường
```

Kiểu `'High' | 'Medium' | 'Low'` (union) nghĩa là severity **chỉ** được là một trong ba chuỗi đó.

## Đề bài

Trong `work.ts`:

1. `bySeverity(alerts, severity)` — các alert có đúng severity đó, giữ thứ tự.
2. `findAlert(alerts, code)` — alert đầu tiên có code đó, hoặc `undefined`.
3. `onlyCodes(alerts, codes)` — các alert có `code` nằm trong mảng `codes`, giữ thứ tự của `alerts`. Dùng `filter` + `includes`.

## Kiểm tra ẩn

- Danh sách alert khác, có code lặp lại, có severity không có alert nào.
- `findAlert` với code không tồn tại và code khác hoa thường.
- `onlyCodes` với `codes` rỗng; mảng gốc không đổi.
- Có `.filter(`, `.find(`, `.includes(`; không dùng vòng lặp hay `.push`.
