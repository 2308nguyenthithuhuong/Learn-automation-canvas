# A2-06 — Vòng lặp `for` có chỉ số, chạy ngược

`for…of` rất tiện, nhưng có lúc bạn cần biết **chỉ số** `i` của phần tử — ví dụ để xoá nó. Khi đó dùng [A] vòng lặp `for` cổ điển:

```ts
for (let i = 0; i < list.length; i++) {
  //  ^ bắt đầu   ^ còn chạy khi   ^ sau mỗi lượt
  console.log(i, list[i]);
}
```

[A] `list.splice(i, 1)` xoá **1** phần tử tại chỉ số `i` khỏi chính mảng đó. Các phần tử phía sau **dồn lên** một ô.

[A] `list.includes(x)` trả `true` nếu `x` có trong `list`.

### Cái bẫy khi xoá trong lúc lặp xuôi

```ts
const codes = ['LATE', 'PEND-CONF', 'PEND-OVERDUE', 'DUE-SOON'];
// muốn xoá mọi mã bắt đầu bằng 'PEND'
for (let i = 0; i < codes.length; i++) {
  if (codes[i].startsWith('PEND')) codes.splice(i, 1);
}
// kết quả: ['LATE', 'PEND-OVERDUE', 'DUE-SOON']  ← sót một cái!
```

Khi `i = 1`, `'PEND-CONF'` bị xoá, `'PEND-OVERDUE'` dồn lên chỉ số 1 — nhưng `i++` đưa vòng lặp sang chỉ số 2, nên nó không bao giờ được xét.

**Cách chữa: lặp ngược**, từ phần tử cuối về đầu. Xoá ở `i` chỉ làm dồn những phần tử **đã xét rồi**:

```ts
for (let i = codes.length - 1; i >= 0; i--) {
  if (codes[i].startsWith('PEND')) codes.splice(i, 1);
}
// ['LATE', 'DUE-SOON']
```

Trong các bộ test doanh nghiệp thật, mẹo lặp ngược này xuất hiện ở những chỗ như "mở lần lượt các nhóm đang đóng trong details panel": mở một nhóm làm danh sách thay đổi, nên đi từ cuối lên là an toàn.

## Đề bài

Viết `removeRules(rules, properties)` trong `work.ts`:

- xoá **khỏi chính mảng `rules`** mọi rule có `property` nằm trong `properties`;
- giữ nguyên thứ tự các rule còn lại;
- trả về số rule đã xoá.

Dùng `for` chạy ngược và `splice`. Bản trong `work.ts` đang lặp xuôi — chạy thử để thấy nó sai ở đâu.

## Kiểm tra ẩn

- Dữ liệu có nhiều rule cần xoá đứng **liền nhau**, ở đầu và ở cuối mảng.
- Không có gì để xoá; xoá hết; danh sách `properties` rỗng.
- Mảng được sửa tại chỗ (người gọi thấy thay đổi), không dùng `.filter`.
