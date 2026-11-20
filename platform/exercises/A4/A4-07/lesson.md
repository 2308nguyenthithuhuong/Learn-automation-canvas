# A4-07 — `Promise.race`: form đăng nhập nào hiện ra trước?

Một tình huống có thật trong các bộ test doanh nghiệp: trang đăng nhập có **hai kiểu**, tùy cấu hình của tài khoản:

- **username-first**: chỉ hỏi tên đăng nhập trước, sang trang sau mới hỏi mật khẩu;
- **classic**: tên đăng nhập và mật khẩu trên cùng một form.

Test không biết trước kiểu nào sẽ hiện. Chờ lần lượt thì hỏng: nếu chờ username-first mà trang lại hiện classic, ta chờ mãi.

[A] **`Promise.race([p1, p2])`** trả về Promise **xong theo cái nào xong trước** (thành công hay lỗi đều tính). Các Promise còn lại cứ chạy tiếp, nhưng kết quả của chúng bị bỏ qua.

Để biết *cái nào* thắng, gắn cho mỗi Promise một nhãn bằng [A] **`.then(() => value)`** — tạo Promise mới cho ra `value` khi Promise gốc xong:

```ts
const winner = await Promise.race([
  api.waitForLoginForm('username-first').then(() => 'username-first' as const),
  api.waitForLoginForm('classic').then(() => 'classic' as const),
]);
```

(`as const` giữ đúng chuỗi `'classic'` thay vì `string` — sẽ học kỹ ở A5.)

## Thêm một "đối thủ": hết giờ

Nếu không form nào hiện, race trên chờ mãi. Thêm một Promise **reject sau `timeoutMs`** vào cuộc đua:

```ts
const timeout = new Promise<never>((_, reject) => {
  setTimeout(() => reject(new Error(`...`)), timeoutMs);
});
```

`Promise<never>`: Promise này không bao giờ cho ra giá trị, chỉ có thể lỗi.

API giả: `api.waitForLoginForm(form)` resolve khi form đó hiện ra; với form không hiện, nó **không bao giờ xong**.

## Đề bài

Viết `detectLoginForm(api, timeoutMs)` trong `work.ts`:

1. Trả về `'username-first'` hoặc `'classic'` — kiểu form hiện ra trước.
2. Nếu sau `timeoutMs` không có form nào: ném lỗi có thông điệp chứa `no login form` và số `timeoutMs`, ví dụ `no login form appeared within 1000 ms`.

## Kiểm tra ẩn

- Cả hai kiểu form, với độ trễ khác nhau.
- Không có form: phải báo lỗi **đúng hạn** (không sớm hơn `timeoutMs`, không trễ quá nhiều).
- Phải dùng `Promise.race`.
