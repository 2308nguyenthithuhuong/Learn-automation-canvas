# A5-08 — Debug: đọc và sửa 6 lỗi `tsc`

Lỗi biên dịch không phải kẻ thù: mỗi lỗi là một **bug được bắt trước khi chạy**. Kỹ năng cần có là **đọc** nó. Mỗi dòng lỗi của `tsc` có dạng:

```
work.ts(12,25): error TS2551: Property 'materail' does not exist on type 'OrderLine'. Did you mean 'material'?
        ^^ ^^         ^^^^^^  message
      line column     code
```

- **dòng, cột**: chỗ TypeScript thấy vấn đề (nguyên nhân có thể ở chỗ khác, ví dụ ở khai báo);
- **mã `TSxxxx`**: loại lỗi — tra mã này là tìm được giải thích;
- **thông điệp**: đọc chậm, nó thường nói *kiểu nào* không khớp *kiểu nào*.

Vài mã hay gặp:

| Mã | Ý nghĩa thường gặp |
|---|---|
| TS2322 | gán giá trị sai kiểu: `Type 'X' is not assignable to type 'Y'` |
| TS2345 | truyền tham số sai kiểu cho một hàm |
| TS2339 / TS2551 | thuộc tính không tồn tại (thường là gõ sai tên) |
| TS2554 | gọi hàm sai số lượng tham số |
| TS18048 | giá trị có thể là `undefined` (thuộc tính optional) |
| TS7006 | tham số chưa có kiểu, bị ngầm hiểu là `any` |

**Sửa đúng nguyên nhân**, đừng bịt miệng trình biên dịch. `any`, `as ...`, `!` hay comment `@ts-ignore` làm lỗi *biến mất khỏi màn hình* nhưng bug vẫn còn.

## Đề bài

`work.ts` là một module nhỏ tính số lượng còn mở của các dòng đơn hàng. Nó có **6 lỗi biên dịch** — chạy để xem danh sách. Sửa lần lượt từng lỗi theo thông điệp, sao cho:

- `openQuantity(line)` = `quantity` trừ `confirmed`; dòng chưa có `confirmed` coi như đã xác nhận `0`;
- `lineLabel(line)` = `<id> / <material>`;
- `totalOpen(lines)` = tổng `openQuantity` của mọi dòng;
- `reportHeader(count)` = `Report for 0004 lines` (số dòng đệm 4 chữ số);
- `reportLines(lines)` = mỗi dòng `<label>: <open quantity>`;
- `linesOfMaterial(lines, material)` = các dòng của vật tư đó.

## Kiểm tra ẩn

- Kết quả đúng trên dữ liệu khác, có và không có `confirmed`.
- Không dùng `any`, ép kiểu `as`, non-null `!`, hay comment tắt kiểm tra (`@ts-ignore`, `@ts-expect-error`, `@ts-nocheck`).
