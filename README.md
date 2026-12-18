# Learn automation canvas

**Live demo (static):** https://learnautomationforcanvas.vercel.app

A hands-on platform for learning **test automation with Playwright + TypeScript**, focused on enterprise UIs whose data grids are drawn on an HTML **canvas**, where rows are pixels and normal locators find nothing.

- **21 modules, 194 exercises** that go from TypeScript basics to real canvas-grid techniques
- Learners write a test, press **Run**, and it runs for real against a mock enterprise app (*Mini Ops*). Results come back step by step: where it failed and why, with screenshots, traces and logs
- A 222-card theory and syntax handbook, a solution for every exercise, and progress tracking
- The static demo lets you browse the roadmap and lessons and use the mock app. Running tests needs the local server (see below)

*Tech:* Playwright, TypeScript, Node.js, Vercel

---

## Tiếng Việt

Nền tảng **học automation test bằng Playwright + TypeScript**, tập trung vào giao diện doanh nghiệp có **canvas grid**: hàng dữ liệu là pixel chứ không phải HTML. Bạn viết test, nhấn **▶ Chạy**, test được chạy thật trên một ứng dụng mô phỏng (Mini Ops), rồi bạn nhận kết quả từng bước: fail ở đâu, vì sao (giải thích tiếng Việt), screenshot, trace và log.

## Bắt đầu nhanh

```bash
cd platform
npx pnpm@10 install
npx playwright install chromium
npx pnpm@10 start
```

Mở http://127.0.0.1:4400, tạo tài khoản và chọn điểm bắt đầu. Chi tiết ở [`learning-docs/04-Setup-and-usage.md`](learning-docs/04-Setup-and-usage.md).

## Bản demo online (tĩnh)

Repo có sẵn cấu hình deploy lên **Vercel** (`vercel.json`). Bản demo cho xem lộ trình, đọc toàn bộ bài học, viết thử code (code lưu trong trình duyệt), trả lời câu hỏi và mở **Mini Ops** tại `/app/` để thao tác tay. Bản demo **không chạy được test**, vì chạy Playwright cần server và Chromium: muốn chạy test thì cài trên máy theo hướng dẫn ở trên.

Build thử: `node platform/scripts/build-static.mjs`, kết quả nằm ở `platform/dist/`.

## Trạng thái

| Phase | Nội dung | Trạng thái |
|---|---|---|
| 1 | Phân tích framework tham chiếu: [`01-Reference-framework-analysis.md`](learning-docs/01-Reference-framework-analysis.md) | ✅ Đã duyệt |
| 2 | Lộ trình 21 module: [`02-Automation-learning-roadmap.md`](learning-docs/02-Automation-learning-roadmap.md) | ✅ Đã duyệt |
| 3 | Danh mục bài tập: [`03-Exercise-catalog.md`](learning-docs/03-Exercise-catalog.md) | ✅ Đã duyệt |
| 4 | Website luyện tập, **bản đầy đủ**: 21 module, 194 bài: [`04-Setup-and-usage.md`](learning-docs/04-Setup-and-usage.md) | ✅ Xong, chờ duyệt |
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
