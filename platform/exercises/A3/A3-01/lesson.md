# A3-01 — Biến đổi từng phần tử với `map`

Ở module A2, muốn biến một mảng thành mảng khác bạn phải tạo mảng rỗng, lặp, rồi `push`. Việc này phổ biến tới mức mảng có sẵn một lệnh riêng:

[A] `list.map(fn)` — gọi `fn` cho **từng** phần tử và trả về **mảng mới** gồm các kết quả, cùng độ dài, cùng thứ tự. Mảng gốc không đổi.

```ts
const quantities = [1, 5, 12];
const doubled = quantities.map((q) => q * 2);     // [2, 10, 24]

type Row = { orderNumber: string; stage: string };
const rows: Row[] = [/* ... */];
const stages = rows.map((row) => row.stage);      // chỉ lấy cột stage
```

`fn` thường là một arrow function viết ngay tại chỗ (bài A2-02). Bạn cũng có thể truyền tên một hàm có sẵn: `labels.map(normalizeLabel)`.

### Làm sạch chữ đọc từ màn hình

Chữ đọc từ giao diện thường "bẩn": thừa dấu cách đầu cuối, xuống dòng, nhiều dấu cách liền nhau. So sánh trực tiếp sẽ fail.

- [A] `text.trim()` — bỏ khoảng trắng ở **đầu và cuối**.
- [A] `text.replace(/\s+/g, ' ')` — thay **mọi** cụm khoảng trắng (dấu cách, tab, xuống dòng; `\s+` = một hoặc nhiều khoảng trắng; `g` = mọi chỗ, không chỉ chỗ đầu tiên) bằng **một** dấu cách.

```ts
'  Order\n   Number '.trim();                         // 'Order\n   Number'
'  Order\n   Number '.trim().replace(/\s+/g, ' ');   // 'Order Number'
```

## Đề bài

Trong `work.ts`:

1. `normalizeLabel(label)` — `trim` rồi gộp mọi cụm khoảng trắng thành một dấu cách.
2. `normalizeLabels(labels)` — áp dụng `normalizeLabel` cho từng nhãn bằng `map`.
3. `orderNumbers(rows)` — trả về mảng `orderNumber` của các dòng, bằng `map`.

## Kiểm tra ẩn

- Nhãn có tab, nhiều dòng, chỉ toàn khoảng trắng (→ `''`), đã sạch sẵn.
- Mảng rỗng; mảng gốc không bị sửa.
- Có `.map(` và `.trim()`; không dùng `for`, `.forEach`, `.push`.
