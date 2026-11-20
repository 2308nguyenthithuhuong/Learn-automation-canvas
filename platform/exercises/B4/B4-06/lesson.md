# B4-06 — Value assertion: `toBe`, `toEqual`, `toContain`, `toMatch`

Loại assertion thứ hai là **value assertion**: bạn đưa cho `expect` một **giá trị** (chuỗi, số, mảng), không phải locator. Nó kiểm tra **một lần**, ngay lập tức, không thử lại, và **không cần `await`** (vì `expect` chỉ nhận một giá trị đã có sẵn).

| [B] Assertion | Pass khi |
|---|---|
| `toBe(x)` | bằng nhau theo `Object.is`: tốt cho số, chuỗi, boolean |
| `toEqual(x)` | **nội dung** bằng nhau: dùng cho mảng, object |
| `toContain(x)` | mảng có phần tử `x`, hoặc chuỗi có chuỗi con `x` |
| `toMatch(/re/)` | chuỗi khớp regex |
| `toBeGreaterThan(n)` | số lớn hơn `n` |
| `toBeDefined()` | không phải `undefined` |

```ts
const names = await tabs.allInnerTexts();
expect(names).toEqual(['Details', 'Alerts']);   // so nội dung mảng
expect(names.length).toBe(2);                    // số: toBe là đủ
expect('SO-10042').toMatch(/^SO-\d{5}$/);         // regex có neo
```

## Bẫy: `toBe` trên mảng

Hai mảng `['a']` và `['a']` là **hai object khác nhau**, nên `toBe` fail dù chúng giống hệt nhau. Log của Playwright còn gợi ý luôn cách sửa:

```
Expected: ["Details", …]
Received: serializes to the same string
```

## Đề bài

1. Chạy starter. Đọc log của `expect(names).toBe([...])`, rồi sửa thành `toEqual`.
2. Khẳng định mảng `names` **chứa** `'Linked Orders'` bằng `toContain`.
3. Khẳng định số tab `names.length` **lớn hơn** 5 bằng `toBeGreaterThan`.
4. Đọc mã đơn (`innerText()` của `.details-panel__header > span`). Khẳng định nó có dạng `SO-` + 5 chữ số bằng `toMatch(/^SO-\d{5}$/)`.

## Kiểm tra ẩn

- Luật: `expect(names).toEqual(`, `expect(names).toContain(`, `toMatch(`, `toBeGreaterThan(`; không còn `expect(names).toBe(`.
