# Learn automation canvas

Nền tảng **học automation test bằng Playwright + TypeScript**, tập trung vào giao diện doanh nghiệp có **canvas grid**: hàng dữ liệu là pixel chứ không phải HTML. Bạn viết test, nhấn **▶ Chạy**, test được chạy thật trên một ứng dụng mô phỏng (Mini Ops), rồi bạn nhận kết quả từng bước: fail ở đâu, vì sao (giải thích tiếng Việt), screenshot, trace và log.

## Bắt đầu nhanh

```bash
cd platform
npx pnpm@10 install
npx playwright install chromium
npx pnpm@10 start
```

Mở http://127.0.0.1:4400, tạo tài khoản và chọn điểm bắt đầu. Chi tiết ở [`learning-docs/04-Setup-and-usage.md`](learning-docs/04-Setup-and-usage.md).

## Trạng thái

| Phase | Nội dung | Trạng thái |
|---|---|---|
| 1 | Phân tích framework tham chiếu: [`01-Reference-framework-analysis.md`](learning-docs/01-Reference-framework-analysis.md) | ✅ Đã duyệt |
| 2 | Lộ trình 21 module: [`02-Automation-learning-roadmap.md`](learning-docs/02-Automation-learning-roadmap.md) | ✅ Đã duyệt |
| 3 | Danh mục bài tập: [`03-Exercise-catalog.md`](learning-docs/03-Exercise-catalog.md) | ✅ Đã duyệt |
| 4 | Website luyện tập, **bản thử**: 45 bài (A1, B1, B2, B3, C2): [`04-Setup-and-usage.md`](learning-docs/04-Setup-and-usage.md) | 🧪 Chờ duyệt |
| 5 | Học có hướng dẫn | Chưa bắt đầu |

## Ba nhóm kiến thức

| Nhãn | Nhóm | Ví dụ |
|---|---|---|
| **[A]** | TypeScript / JavaScript | `const`, hàm, mảng, `async/await`, type |
| **[B]** | Playwright chuẩn | `test`, `expect`, locator, `toPass`, `page.mouse` |
| **[C]** | Helper của framework | `openGridRow`, `waitForGridBody`, `attachStepShot` |

## Quy ước

- Phần giải thích và giao diện nền tảng học bằng **tiếng Việt**.
- Code, tên lệnh và log bằng **tiếng Anh**. Mock-up giữ nhãn tiếng Anh như app thật.
- Repo này không chứa code, tên hệ thống hay dữ liệu nội bộ của bất kỳ công ty nào. Dữ liệu người học (`platform/data/`) và tài liệu nội bộ (`internal/`) không bao giờ được commit.
