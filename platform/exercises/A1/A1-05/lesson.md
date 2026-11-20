# A1-05 — Rẽ nhánh với `if / else` và toán tử ba ngôi

**Rẽ nhánh** (branching) nghĩa là chạy đoạn code này hay đoạn code kia tuỳ theo một điều kiện.

[A] `if / else if / else` — thử lần lượt từng điều kiện, chạy nhánh **đầu tiên** đúng:

```ts
function sizeOf(quantity: number): string {
  if (quantity === 0) {
    return 'empty';
  } else if (quantity < 10) {
    return 'small';
  } else {
    return 'large';
  }
}
```

[A] **Toán tử ba ngôi** (ternary) `điều_kiện ? giá_trị_nếu_đúng : giá_trị_nếu_sai` — một `if/else` thu gọn trên một dòng, dùng khi chỉ cần chọn giữa **hai giá trị**:

```ts
const label = isLate ? 'late' : 'on time';
```

[A] `throw new Error('...')` — dừng hàm ngay và báo lỗi. Trong test, một đầu vào **không hợp lệ** nên làm test đỏ ngay với thông điệp rõ ràng, thay vì lặng lẽ trả về một giá trị sai khiến lỗi lộ ra ở chỗ khác rất xa.

```ts
throw new Error(`Unknown size: ${size}`);
```

## Đề bài

Trong `work.ts`:

1. `orderSuffix(type)` trả về hậu tố cho từng loại đơn, viết bằng `if / else if / else`:

   | type | kết quả |
   |---|---|
   | `'sales'` | `'SO'` |
   | `'purchase'` | `'PO'` |
   | `'process'` | `'PR'` |
   | bất kỳ giá trị nào khác | `throw new Error(...)`, thông điệp có chứa chính giá trị sai đó |

2. `itemLabel(count)` trả về `'1 item'` khi `count` là `1`, còn lại là `` `${count} items` `` (ví dụ `'0 items'`, `'3 items'`). Viết bằng toán tử ba ngôi.

## Kiểm tra ẩn

- Ba loại đơn hợp lệ trả đúng hậu tố.
- Các loại lạ (`'Sales'` viết hoa, chuỗi rỗng, `'transfer'`) đều phải báo lỗi, và thông điệp lỗi chứa giá trị đã truyền vào.
- `itemLabel` với các số khác ví dụ.
- Có `if`, `else`, `throw new Error` và một toán tử ba ngôi.
