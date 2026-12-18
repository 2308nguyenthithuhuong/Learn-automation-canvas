// "Cài trên máy": how to install the practice platform (and Playwright) on your own computer.
// Shown as a full page (#/setup) and as a small collapsible note inside Playwright exercises.

const REPO = 'https://github.com/2308nguyenthithuhuong/Learn-automation-canvas.git';

export const INSTALL_COMMANDS = `git clone ${REPO}
cd Learn-automation-canvas/platform
npx pnpm@10 install
npx playwright install chromium
npx pnpm@10 start`;

/** The short note: the 5 commands and where to look next. */
export function setupNoteHtml() {
  return `<details class="setup-note">
    <summary>Chạy test Playwright trên máy của bạn: 5 lệnh</summary>
    <ol>
      <li>Cài <b>Node.js ≥ 22.18</b> (khuyên dùng bản LTS mới nhất) và <b>Git</b>.</li>
      <li>Mở terminal (PowerShell / Terminal) và chạy:
        <div class="code-block"><div class="code-block__bar"><span>terminal</span><button class="copy" type="button" data-copy aria-label="Chép lệnh">Chép</button></div><pre><code>${INSTALL_COMMANDS}</code></pre></div></li>
      <li>Mở <a href="http://127.0.0.1:4400" target="_blank" rel="noopener">http://127.0.0.1:4400</a>, tạo tài khoản, bấm <b>▶ Chạy</b>.</li>
    </ol>
    <p class="muted">Chi tiết và cách xử lý lỗi: <a href="#/setup">hướng dẫn cài đặt đầy đủ</a>.</p>
  </details>`;
}

/** The full page. */
export function setupPageHtml() {
  return `<div class="container narrow setup-page prose">
    <span class="eyebrow">Cài trên máy</span>
    <h1>Cài nền tảng luyện tập trên máy của bạn</h1>
    <p class="lede">Bản demo trên web chỉ chạy được các bài TypeScript (nhóm A). Các bài <b>Playwright (nhóm B, C)</b> cần một server trên máy của bạn để mở trình duyệt Chromium và điều khiển nó. Cài đặt khoảng 5–10 phút, chỉ làm một lần.</p>

    <h2>1. Chuẩn bị</h2>
    <div class="table-wrap"><table>
      <tr><th>Cần có</th><th>Phiên bản</th><th>Kiểm tra bằng lệnh</th></tr>
      <tr><td><a href="https://nodejs.org" target="_blank" rel="noopener">Node.js</a></td><td>≥ 22.18 (LTS mới nhất)</td><td><code>node --version</code></td></tr>
      <tr><td><a href="https://git-scm.com" target="_blank" rel="noopener">Git</a></td><td>bất kỳ</td><td><code>git --version</code></td></tr>
      <tr><td>VS Code</td><td>tuỳ chọn</td><td>để làm bài bằng nút "VS Code"</td></tr>
    </table></div>
    <p class="muted">Không cần cài pnpm hay Playwright riêng: <code>npx pnpm@10</code> tự tải pnpm, còn Playwright được cài cùng project.</p>

    <h2>2. Cài đặt</h2>
    <div class="code-block"><div class="code-block__bar"><span>terminal</span><button class="copy" type="button" data-copy aria-label="Chép lệnh">Chép</button></div><pre><code># 1. Tải mã nguồn
git clone ${REPO}
cd Learn-automation-canvas/platform

# 2. Cài thư viện (trong đó có @playwright/test và TypeScript)
npx pnpm@10 install

# 3. Tải trình duyệt Chromium cho Playwright (~130 MB, một lần)
npx playwright install chromium</code></pre></div>

    <h2>3. Chạy</h2>
    <div class="code-block"><div class="code-block__bar"><span>terminal</span><button class="copy" type="button" data-copy aria-label="Chép lệnh">Chép</button></div><pre><code>npx pnpm@10 start</code></pre></div>
    <p>Terminal in ra hai địa chỉ. Giữ cửa sổ terminal mở trong lúc học.</p>
    <div class="table-wrap"><table>
      <tr><td><a href="http://127.0.0.1:4400" target="_blank" rel="noopener">http://127.0.0.1:4400</a></td><td><b>Nền tảng học</b>: mở trang này</td></tr>
      <tr><td>http://127.0.0.1:4401</td><td>Mini Ops: ứng dụng mà test của bạn chạy trên đó</td></tr>
    </table></div>
    <p>Tạo tài khoản, chọn điểm bắt đầu, mở một bài rồi bấm <b>▶ Chạy</b>. Nút <b>▶ Chạy & xem trình duyệt</b> mở Chromium thật và chạy chậm để bạn quan sát từng thao tác.</p>

    <h2>4. Lần sau</h2>
    <div class="code-block"><div class="code-block__bar"><span>terminal</span><button class="copy" type="button" data-copy aria-label="Chép lệnh">Chép</button></div><pre><code>cd Learn-automation-canvas/platform
git pull                # lấy bài và bản sửa mới nhất
npx pnpm@10 install     # chỉ cần khi có thư viện mới
npx pnpm@10 start</code></pre></div>

    <h2>5. Xử lý lỗi thường gặp</h2>
    <div class="table-wrap"><table>
      <tr><th>Thông báo</th><th>Cách xử lý</th></tr>
      <tr><td><code>'node' is not recognized</code> / <code>command not found</code></td><td>Chưa cài Node.js, hoặc cần mở terminal mới sau khi cài.</td></tr>
      <tr><td>Node báo không hiểu file <code>.ts</code></td><td>Node quá cũ: cài bản ≥ 22.18.</td></tr>
      <tr><td><code>Executable doesn't exist … chromium</code></td><td>Chạy lại <code>npx playwright install chromium</code> trong thư mục <code>platform</code>.</td></tr>
      <tr><td><code>EADDRINUSE</code> (cổng 4400/4401 đang bận)</td><td>Một server cũ còn chạy: đóng nó, hoặc chạy với cổng khác: <code>UI_PORT=4500 APP_PORT=4501 npx pnpm@10 start</code> (PowerShell: <code>$env:UI_PORT=4500; $env:APP_PORT=4501; npx pnpm@10 start</code>).</td></tr>
      <tr><td>Lỗi chứng chỉ / mạng khi tải thư viện hay Chromium sau proxy công ty</td><td>Đặt biến <code>NODE_EXTRA_CA_CERTS</code> trỏ tới chứng chỉ gốc của proxy, hoặc cài từ mạng không qua proxy.</td></tr>
      <tr><td>Bấm Chạy, báo "Không có test nào chạy"</td><td>File cần ít nhất một <code>test(...)</code>; xem lại phần đề bài.</td></tr>
    </table></div>

    <h2>6. Dữ liệu của bạn</h2>
    <p>Tài khoản, tiến độ và code làm bài chỉ lưu trên máy bạn (thư mục <code>platform/data/</code>), không gửi đi đâu. Mật khẩu được lưu dạng băm.</p>
  </div>`;
}
