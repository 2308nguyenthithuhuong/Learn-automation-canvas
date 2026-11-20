# A4-04 — `try / catch`: lỗi phải nói rõ nguyên nhân

Khi một Promise bị **reject** (thất bại), `await` sẽ **ném lỗi** (throw) ngay tại dòng đó. Nếu không ai bắt, test dừng và báo lỗi.

[A] **`try { ... } catch (error) { ... }`** bắt lỗi xảy ra trong khối `try`:

```ts
try {
  const order = await api.fetchOrder('SO-1001');
} catch (error) {
  // we only get here if fetchOrder failed
}
```

Lưu ý: chỉ khi có `await` thì lỗi của Promise mới bị `catch` bắt được. Quên `await` thì lỗi "thoát" ra ngoài.

Trong TypeScript strict, `error` trong `catch` có kiểu **`unknown`** (chưa biết là gì — ai cũng có thể `throw` bất cứ thứ gì). Muốn đọc `.message`, kiểm tra trước:

```ts
const reason = error instanceof Error ? error.message : String(error);
```

## Một thông điệp lỗi tốt

Lỗi API giả chỉ nói `HTTP 500 Internal Server Error`. Đọc báo cáo test lúc 2 giờ sáng, bạn sẽ hỏi ngay: *đơn nào?* Vì vậy thói quen tốt là bắt lỗi kỹ thuật và [A] **ném lại** (rethrow) một lỗi nói rõ *đang làm gì, với dữ liệu nào, vì sao hỏng*:

```ts
throw new Error(`Could not read order ${id}: ${reason}`, { cause: error });
```

Tham số thứ hai `{ cause: error }` giữ lại lỗi gốc, để ai cần chi tiết vẫn tìm được.

## Đề bài

Viết `readOrder(api, id)` trong `work.ts`:

1. Trả về đơn hàng nếu `api.fetchOrder(id)` thành công.
2. Nếu thất bại: ném `new Error(...)` có thông điệp chứa **mã đơn** và **nguyên nhân** (thông điệp của lỗi gốc, có mã HTTP), ví dụ `Could not read order SO-1002: HTTP 500 Internal Server Error`.
3. Lỗi mới phải có `cause` là lỗi gốc.

## Kiểm tra ẩn

- Đơn đọc được → trả về đúng đơn.
- Lỗi 500, 503, và đơn không tồn tại (404) → thông điệp chứa mã đơn và mã HTTP; `cause` là lỗi gốc.
- Phải dùng `try / catch` và `throw new Error`.
