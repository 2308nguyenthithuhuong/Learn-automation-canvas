# A3-06 — Optional chaining `?.` và `??`

Dữ liệu đọc từ màn hình hay từ API thường **có thể vắng**: chuỗi thông tin phân trang chưa hiện, đơn hàng chưa có owner, ô số lượng để trống. Đọc thẳng vào một giá trị `undefined` sẽ làm test chết với lỗi `TypeError: Cannot read properties of undefined`.

[A] **Optional chaining** `?.` — "nếu bên trái là `null` / `undefined` thì dừng lại và cho ra `undefined`, còn không thì đọc tiếp":

```ts
order.owner?.name        // undefined nếu order.owner không có, thay vì TypeError
match?.[1]               // phần tử số 1 của match, hoặc undefined nếu match là null
```

[A] **Nullish coalescing** `??` — "nếu bên trái là `null` / `undefined` thì dùng bên phải":

```ts
order.owner?.name ?? 'Unassigned'
order.quantity ?? 1      // 0 vẫn là 0!
order.quantity || 1      // 0 thành 1 — thường là bug
```

### Đọc một con số trong chuỗi bằng `exec`

Bảng dữ liệu thường hiện chuỗi như `Showing 1 to 25 out of 132`. [A] `regex.exec(text)` trả về `null` nếu không khớp, hoặc một mảng: phần tử `[0]` là đoạn khớp đầy đủ, `[1]` là phần trong cặp ngoặc `( )` đầu tiên.

```ts
/out of (\d+)/.exec('Showing 1 to 25 out of 132');   // ['out of 132', '132', ...]
/out of (\d+)/.exec('No rows');                      // null
```

`\d+` nghĩa là "một hoặc nhiều chữ số". Ghép lại thành một dòng an toàn:

```ts
Number(/out of (\d+)/.exec(info ?? '')?.[1] ?? 0)
//                         ^ info có thể undefined: exec cần một chuỗi
//                                    ^ exec có thể trả null
//                                            ^ không có số → 0
```

## Đề bài

Trong `work.ts`:

1. `totalRowCount(info)` — số sau `out of` trong chuỗi, dạng `number`. Không có chuỗi (`undefined`), chuỗi rỗng, hoặc không khớp → `0`.
2. `ownerName(order)` — `order.owner.name`, hoặc `'Unassigned'` khi không có owner hay owner không có tên. Một tên rỗng `''` vẫn là tên (giữ nguyên).
3. `quantityOf(order)` — `order.quantity`, hoặc `1` khi nó là `null` / `undefined`. Số `0` phải giữ là `0`.

## Kiểm tra ẩn

- 5 chuỗi thông tin khác, có chuỗi rỗng và `undefined`, có số nhiều chữ số.
- Đơn không có owner, owner không có tên, owner tên rỗng.
- Số lượng `0`, `null`, không có.
- Có `?.`, `??`, `.exec(`; không dùng `||` hay `if`.
