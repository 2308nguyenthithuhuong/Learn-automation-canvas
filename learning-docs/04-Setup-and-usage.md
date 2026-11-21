# 04 — Cài đặt và sử dụng nền tảng luyện tập

> **Phase 4: bản đầy đủ.** 21 module (A1–A5, B1–B8, C1–C8), **194 bài** (149 luyện riêng, 22 debug, 21 tổng hợp, 2 chỉ có câu hỏi). Nhiều bài có thêm câu hỏi hiểu bài. Mini Ops gồm 11 màn hình luyện tập, cộng với ứng dụng **Ops** đầy đủ cho nhóm C.

## 1. Yêu cầu

| Thành phần | Phiên bản | Ghi chú |
|---|---|---|
| Node.js | **≥ 22.18 hoặc ≥ 23.6** (đã thử trên 25.x) | Server viết bằng TypeScript và chạy thẳng nhờ tính năng *type stripping* của Node, không cần build |
| pnpm | 10.x | Không cần cài riêng: dùng `npx pnpm@10 …` |
| Chromium cho Playwright | tải bằng `playwright install chromium` | khoảng 130 MB, tải một lần |
| VS Code | tuỳ chọn | để mở bài bằng nút "Mở trong VS Code" |

## 2. Cài đặt (một lần)

```bash
cd platform
npx pnpm@10 install
npx playwright install chromium
```

## 3. Chạy

```bash
cd platform
npx pnpm@10 start          # hoặc: node server/index.ts
```

Server mở 2 cổng:

| Địa chỉ | Là gì |
|---|---|
| http://127.0.0.1:4400 | **Nền tảng học** (giao diện tiếng Việt) |
| http://127.0.0.1:4401 | **Mini Ops**: ứng dụng được kiểm thử (mock-up, nhãn tiếng Anh). Test của bạn chạy trên địa chỉ này qua `baseURL` |

Đổi cổng bằng biến môi trường `UI_PORT` / `APP_PORT`.

## 3b. Bản demo tĩnh (Vercel)

`vercel.json` ở thư mục gốc repo cấu hình Vercel như sau:

| Thiết lập | Giá trị |
|---|---|
| Install command | không cài gì (bản demo không cần thư viện) |
| Build command | `node platform/scripts/build-static.mjs` |
| Output directory | `platform/dist` |
| Rewrite | `/app/*` → `/app/index.html` (Mini Ops là SPA) |

Trong *Project Settings* của Vercel, để **Root Directory** là thư mục gốc repo và **Framework Preset** là *Other*. Muốn người ngoài xem được link, tắt *Deployment Protection → Vercel Authentication*.

Bản demo có và không có (nhóm A **chạy được ngay trong trình duyệt**: TypeScript compiler đóng gói kèm biên dịch code và chạy test công khai + test ẩn; chỉ thiếu type-check và bộ test ẩn của A5 vì chúng cần Node.js):

| Có | Không có |
|---|---|
| Lộ trình, bài học, đề bài, luật, danh sách kiểm tra ẩn | Chạy test Playwright của nhóm B/C (▶ Chạy hiện hướng dẫn cài trên máy) |
| ▶ Chạy bài nhóm A ngay trong trình duyệt | Type-check TypeScript |
| Editor (code lưu trong `localStorage` của trình duyệt) · 🔑 Lời giải (nhóm A: sau khi pass hoặc 5 lần fail; nhóm B/C: mở sau khi xác nhận) | Tài khoản, lịch sử chạy |
| Câu hỏi hiểu bài (chấm ngay trên trình duyệt) | Kiểm tra ẩn, screenshot, trace |
| Mini Ops tại `/app/`, với kịch bản truyền qua URL (ví dụ `/app/?entry=grid&rows=1&blankMs=2000`) | |

Kiểm tra bản build: `node platform/scripts/build-static.mjs`, phục vụ `platform/dist/` bằng một static server bất kỳ, rồi chạy `node platform/scripts/static-smoke.mjs <url>`.

## 4. Sử dụng

1. **Tạo tài khoản** ở trang đăng nhập. Tài khoản chỉ lưu trên máy này.
2. **Chọn điểm bắt đầu**: chưa biết lập trình (A1), biết JS cơ bản (A3), biết JS (A5), biết TS (B1), hoặc biết Playwright (C1). Đổi lại được bất cứ lúc nào ở menu "Điểm bắt đầu".
3. Ở trang **Lộ trình**, chọn một bài. Ô màu xanh là đã xong, màu vàng là đang làm.
4. Trang bài tập có bố cục kiểu "Try it": **bài học | editor | kết quả**.
   - Thanh trên cùng có **▶ Chạy**, Lưu, File gốc… Bên phải thanh có 📖 (ẩn/hiện bài học) và ⇅/⇆ (khung kết quả bên cạnh hoặc bên dưới). Lựa chọn được nhớ cho lần sau.
   - Khung kết quả có 2 tab: **Kết quả** (từng test, giải thích lỗi, screenshot, log) và **Ứng dụng (Mini Ops)**, là app thật với đúng kịch bản của bài (↗ mở trong tab mới).
   - Tab **📘 Lý thuyết** (mở sẵn ở lần đầu vào bài): một thẻ cho mỗi lệnh bài dùng, gồm Là gì, Cú pháp, ví dụ **▶ Thử ngay** (sửa được, chạy ngay trong trang) và Lỗi hay gặp. Toàn bộ 222 thẻ có ở trang **📚 Sổ tay cú pháp** (menu trên cùng, có ô tìm kiếm).
5. Các phần của trang bài tập:
   - **Bài học**: giải thích tiếng Việt, ví dụ code tiếng Anh, đề bài.
   - **Test chấm (công khai)** (chỉ có ở nhóm A): test chạy trên code của bạn. Ngoài ra còn một bộ test ẩn với dữ liệu khác.
   - **Luật & kiểm tra ẩn**: những gì hệ thống kiểm tra thêm.
   - **Lịch sử chạy**: bấm vào một lần chạy cũ để xem lại kết quả.
   - **Editor**: `Ctrl+Enter` để chạy, `Ctrl+S` để lưu, `Tab` để thụt lề.
5. Nhấn **▶ Chạy**. Hệ thống lần lượt:
   1. kiểm tra **luật trên code** (bắt buộc dùng / cấm dùng lệnh nào đó);
   2. biên dịch **TypeScript** ở chế độ strict. Nếu có lỗi, test chưa chạy và lỗi được đánh dấu ● trên số dòng;
   3. chạy **Playwright** thật trên Mini Ops;
   4. chạy **kiểm tra ẩn** (app ghi nhận bạn đã thật sự làm đúng việc chưa).
6. **Đọc bảng kết quả**: mỗi lỗi có *loại lỗi*, *giải thích tiếng Việt*, *gợi ý sửa*, *thông báo gốc tiếng Anh*, nút nhảy tới dòng lỗi, screenshot lúc fail và trace để tải về. Cảnh báo "có thể thiếu `await`" được đánh dấu ▲.
7. **▶ Chạy & xem trình duyệt**: mở Chromium thật và chạy chậm để bạn quan sát.
8. **👁 Xem mock-up**: mở Mini Ops với đúng kịch bản của bài để bạn thao tác tay trước khi viết test.
9. **Mở trong VS Code**: mở file làm bài của bạn (`platform/data/workspaces/<tên>/<bài>/…`). Sửa trong VS Code, lưu lại, rồi bấm **⟳ Tải lại từ file** hoặc **▶ Chạy** trên web.
10. **Bài tổng hợp (T)** phải **pass 2 lần liên tiếp** mới tính là xong.
11. **🔑 Lời giải** mở sau khi bạn pass bài, hoặc sau 5 lần chạy fail (có hỏi xác nhận).

## 5. Bảng phân loại lỗi

| Loại lỗi | Thường do |
|---|---|
| Lỗi TypeScript (chưa chạy test) | gõ sai tên, thiếu dấu ngoặc, sai kiểu |
| Locator khớp nhiều phần tử | locator quá rộng (strict mode) |
| Không tìm thấy phần tử / chưa sẵn sàng | selector sai, phần tử ẩn, cần thao tác khác trước |
| Phần tử bị che | popover / tooltip / lớp phủ nằm đè |
| Phần tử bị render lại | app vẽ lại vùng đó đúng lúc lệnh chạy |
| Phần tử không thao tác được | đang disable / chỉ đọc |
| Assertion chờ hết thời gian | trạng thái hoặc nội dung chưa đúng (so sánh *Expected* / *Received*) |
| Kết quả không như mong đợi | assertion so sánh giá trị (không tự chờ) bị sai |
| Khối retry hết thời gian / Giá trị không bao giờ đạt | `toPass` / `expect.poll` chờ hết thời gian |
| Cả test quá thời gian | một lần chờ bên trong quá dài |
| Trình duyệt đóng trước khi lệnh xong | gần như luôn do quên `await` |
| Lỗi JavaScript lúc chạy | gọi thứ không tồn tại / đọc thuộc tính của `undefined` |
| Kiểm tra ẩn chưa đạt | test pass nhưng làm sai việc (mở sai hàng, chưa lưu, chưa khôi phục…) |

## 6. Kiểm chứng môi trường học (cho người bảo trì)

```bash
cd platform
node scripts/validate.ts              # tất cả các bài
node scripts/validate.ts C2 B3-05     # một module và/hoặc một bài
```

Với mỗi bài, script kiểm tra: **lời giải phải pass** (bài T phải pass 2 lần liên tiếp), và **file khởi đầu phải fail** vì đúng lý do bài muốn dạy. Kết quả lưu ở `platform/data/validate/summary.txt`.

Muốn kiểm chứng khi server đang chạy, dùng slot và cổng riêng:

```bash
RUN_SLOT=v APP_PORT=4411 node scripts/validate.ts
```

Kiểm tra nhanh giao diện (server phải đang chạy):

```bash
node scripts/ui-smoke.mjs C2-03
```

## 7. Cấu trúc thư mục

```
platform/
├── server/            Node + TypeScript (không cần build)
│   ├── index.ts       giao diện học + API (cổng 4400)
│   ├── app-server.ts  Mini Ops + ghi nhận sự kiện cho kiểm tra ẩn (cổng 4401)
│   ├── runner.ts      luật → tsc → Playwright → kiểm tra ẩn → kết quả
│   ├── explain.ts     phân loại lỗi + giải thích tiếng Việt
│   ├── catalog.ts     đọc module / bài tập
│   └── store.ts       tài khoản (mật khẩu băm scrypt), tiến độ, file làm bài, lịch sử
├── web/               giao diện học (HTML/CSS/JS thuần, tiếng Việt)
├── mocks/             Mini Ops: 11 màn hình luyện tập + ứng dụng Ops (screens/ops/*) + backend giả (backend.js, backend/*.js)
├── practice-kit/      project Playwright của người học: config, tsconfig (alias), kit/fixtures.ts, kit/utils/*
├── exercises/         modules.json + <module>/<bài>/{meta.json, lesson.md, starter.ts, solution.ts, visible/hidden.spec.ts}
├── syntax/            sổ tay cú pháp: cards/<id>.md (222 thẻ) + map.<A|B|C>.json (lệnh của bài → thẻ)
├── scripts/           syntax-check.mjs (kiểm tra sổ tay), validate.ts, kit-check.ts (tự kiểm tra helper), ui-smoke.mjs, build-static.mjs, static-smoke.mjs
└── data/              (KHÔNG commit) tài khoản, tiến độ, file làm bài, kết quả chạy
```

## 8. Thêm một bài tập mới

1. Tạo `exercises/<MODULE>/<ID>/` với các file như một bài có sẵn (ví dụ `C2-03`).
2. `meta.json`: `kind` (I/K/T/D/Q), `file` (`work.ts` cho nhóm A, `exercise.spec.ts` cho B/C), `scenario` (màn hình và bẫy của Mini Ops), `rules`, `checks`, `quiz`, `consecutive`.
3. Chạy `node scripts/validate.ts <ID>` cho tới khi không còn lỗi.
4. Nội dung public: không ghi tên hệ thống, mã nội bộ hay code của công ty.

## 9. Dữ liệu và quyền riêng tư

- Tài khoản, tiến độ, code và kết quả chạy chỉ lưu trong `platform/data/` trên máy này. Thư mục này đã nằm trong `.gitignore`.
- Mật khẩu được băm bằng scrypt với salt riêng cho từng người, không lưu dạng thô.
- Nền tảng không gửi dữ liệu ra ngoài.

## 10. Xử lý sự cố

| Triệu chứng | Cách xử lý |
|---|---|
| `EADDRINUSE` khi start | Cổng 4400/4401 đang bị dùng: tắt server cũ hoặc đặt `UI_PORT` / `APP_PORT` khác |
| `Executable doesn't exist … chromium` | Chạy `npx playwright install chromium` trong `platform/` |
| Lỗi chứng chỉ khi tải gói / trình duyệt sau proxy công ty | Đặt `NODE_EXTRA_CA_CERTS` trỏ tới chứng chỉ gốc của proxy |
| Node báo không hiểu file `.ts` | Nâng Node lên ≥ 22.18 (hoặc ≥ 23.6) |
