# C1-04 — Tự viết `switchRole`: nhãn đổi trước, token đến sau

Tài khoản luyện tập có ba **role** (vai trò, quyết định được xem và làm gì): `Super Role` (mặc định), `Read Only Role` và `Planner Role`. Mỗi role thấy một bộ dashboard khác nhau. Ví dụ role Read Only chỉ thấy dashboard **Sales Orders**.

## Đổi role trên giao diện

1. Bấm nút người dùng ở góc phải trên: `.fixed-shell-section__user-settings .trigger`. Panel `.user-settings.open` mở ra.
2. Dòng **Selected Role** (`.selection-row` có chữ "Selected Role") có nút `.selected-dropdown-item` hiện role hiện tại. Bấm vào thì danh sách `.dropdown-menu a` hiện ra, nhưng các mục **mount trễ ~300 ms**.
3. Bấm role mới.

## Cái bẫy

Sau khi bạn bấm:

- **nhãn** của picker đổi **ngay lập tức**;
- 1,5 giây sau app mới xin **token mới** (role nằm trong token), lưu vào sessionStorage `mini-ops.token`, rồi **reload toàn bộ app**.

Nếu chỉ chờ nhãn đổi rồi gọi API ngay, API call vẫn mang **token cũ**, tức là vẫn là role cũ. Test có thể pass hoặc fail tuỳ máy nhanh hay chậm.

Bằng chứng đúng là **token đã đổi**, rồi app đã boot lại. Hai cách:

```ts
// Cách 1: poll token. Trong lúc app reload, page.evaluate có thể throw, nên .catch(() => null)
const stale = await accessToken(page);                       // [C] đọc token hiện tại
await option.click();
await expect.poll(async () => {
  const now = await accessToken(page).catch(() => null);
  return !!now && now !== stale;
}, { timeout: 15_000 }).toBe(true);

// Cách 2: chờ /api/profile được gọi bằng một token KHÁC token cũ (đặt chờ TRƯỚC khi click)
const reloaded = page.waitForResponse(async (r) =>
  r.url().endsWith('/api/profile') && r.ok() &&
  (await r.request().headerValue('authorization')) !== `Bearer ${stale}`, { timeout: 15_000 });
```

Sau đó chờ `app-main-navigation` hiện lại, rồi mở settings xem nhãn đã đúng role mới chưa.

`switchRole` nên **trả về role cũ** để cuối test bạn đổi lại được (`await switchRole(page, previous)`).

## Đề bài

Viết `switchRole(page, role)`: mở settings → đọc role hiện tại → chọn `role` → chờ token mới → chờ app boot lại → kiểm tra nhãn → trả về role cũ. Nếu `role` đã là role hiện tại thì chỉ đóng panel và trả về.

Test có sẵn đổi sang Read Only, gọi `apiGet(page, 'ops/dashboards')` **ngay sau đó** và mong chỉ thấy `Sales Orders`. Sau đó test đổi lại role cũ.

## Kiểm tra ẩn

- App thật sự reload dưới role Read Only, và cuối test đã quay về Super Role.
- Không import bản có sẵn, không `waitForTimeout`.
