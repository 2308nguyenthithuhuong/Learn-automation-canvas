# B5-01 — Auto-waiting và `actionTimeout`

Module B5 dùng mock-up **Order tracker**: một màn hình cố ý chậm và "khó tính", giống nhiều app doanh nghiệp thật.

## Auto-waiting

Trước mỗi **action** (`click`, `fill`, `check`…), Playwright tự kiểm tra phần tử đã **sẵn sàng** chưa. Việc này gọi là **actionability**: phần tử phải có trong DOM, hiển thị, đứng yên (không đang chạy animation), nhận được cú click, và **enabled**. Chưa đủ thì nó chờ.

```ts
await page.getByRole('button', { name: 'Load details' }).click();   // [B] chờ nút enabled rồi mới bấm
```

Chờ bao lâu? Tối đa **`actionTimeout`**. Project này đặt 5 giây trong `playwright.config.ts`. Có thể đổi:

- cho **một lệnh**: `click({ timeout: 1_000 })`;
- cho **cả file**: `test.use({ actionTimeout: 1_000 })`.

## Các loại timeout

| Timeout | Giới hạn gì | Ở đây |
|---|---|---|
| `actionTimeout` | mỗi action: `click`, `fill`… | 5 s |
| `expect.timeout` | mỗi web-first assertion | 5 s |
| `navigationTimeout` | `goto`, `waitForURL` | 15 s |
| `timeout` | **cả test** | 30 s |

## Biến thí nghiệm thành assertion: `rejects`

Muốn khẳng định một lệnh **phải thất bại**, hãy đưa promise của nó cho `expect` và dùng `.rejects`:

```ts
await expect(button.click({ timeout: 1_000 })).rejects.toThrow(/Timeout 1000ms/);   // [B]
```

## Đề bài

Nút **Load details** bị disabled khoảng **4 giây** sau khi trang mở.

1. Chạy starter. Click với `timeout: 1_000` fail. Đọc log: `Timeout 1000ms exceeded` và các dòng `element is not enabled` → nút còn disabled, Playwright đã chờ rồi bỏ cuộc.
2. Bọc lần click 1 giây đó trong `await expect(...).rejects.toThrow(/Timeout 1000ms/)`.
3. Sau đó bấm lại bằng `click()` thường. Lần này nó **tự chờ** nút enabled rồi bấm.
4. Khẳng định `#load-result` hiện `Details loaded`.
5. Trả lời quiz.

## Kiểm tra ẩn

- Luật: có `click({ timeout: 1_000 })` và `.rejects.toThrow(`; không dùng `waitForTimeout`, không dùng `force: true`.
- Nút Load details được bấm thành công **đúng một lần**.
