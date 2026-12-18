import { esc, markdown } from './md.js';
import { attachHighlighter } from './hl.js';
import { runInBrowser, runSnippet } from './browser-runner.js';
import { runPlaywright } from './pw/runtime.js';
import { setupNoteHtml, setupPageHtml } from './setup-guide.js';
import { STATIC_RUN_NOTICE, staticApi } from './static-api.js';

/** The Vercel build: lessons and Mini Ops only, no practice server behind it. */
const STATIC = !!window.LAC_STATIC;
const REPO_URL = 'https://github.com/2308nguyenthithuhuong/Learn-automation-canvas';

const view = document.getElementById('view');
const KIND = { I: 'Luyện riêng', K: 'Kết hợp', T: 'Tổng hợp', D: 'Debug', Q: 'Câu hỏi' };
const KIND_HINT = {
  I: 'Một kỹ năng, một lệnh: làm quen trước khi ghép.',
  K: 'Ghép các lệnh đã học vào một tình huống.',
  T: 'Bài tổng hợp nhiều bước, như một test thật.',
  D: 'Một test có sẵn đang hỏng: tìm và sửa lỗi.',
  Q: 'Câu hỏi kiểm tra hiểu bài, không cần viết code.',
};
const TRACKS = {
  A: { name: 'TypeScript & JavaScript', lead: 'Nền tảng ngôn ngữ', text: 'Biến, hàm, mảng, async/await và đủ TypeScript để đọc mọi test.' },
  B: { name: 'Playwright', lead: 'Kiểm thử trình duyệt', text: 'Locator khi không có test id, thao tác, assertion, chờ, fixture, session và mạng.' },
  C: { name: 'Framework & Canvas', lead: 'Như một dự án thật', text: 'Fixture dùng chung, đọc và bấm lưới canvas, dashboard, dialog, dữ liệu test và báo cáo.' },
};
const LEVELS = [
  { id: 'A1', title: 'Tôi chưa biết lập trình', text: 'Bắt đầu từ biến, kiểu dữ liệu và điều kiện.' },
  { id: 'A3', title: 'Tôi biết JavaScript cơ bản', text: 'Đã biết biến, hàm, mảng, vòng lặp. Vào thẳng phần xử lý dữ liệu nâng cao.' },
  { id: 'A5', title: 'Tôi biết JavaScript, chưa biết TypeScript', text: 'Đã quen async/await. Bắt đầu từ TypeScript.' },
  { id: 'B1', title: 'Tôi biết TypeScript, chưa biết Playwright', text: 'Bắt đầu từ project Playwright đầu tiên.' },
  { id: 'C1', title: 'Tôi biết Playwright, muốn học framework & Canvas', text: 'Bắt đầu từ nền móng của một framework test.' },
];

// ---------- Icons ----------
const ICONS = {
  play: '<path d="M7 4.5v15l12.5-7.5z" fill="currentColor" stroke="none"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  'arrow-right': '<path d="M5 12h14M13 6l6 6-6 6"/>',
  'arrow-left': '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  save: '<path d="M5 4h11l3 3v13H5z"/><path d="M8 4v5h7V4M8 20v-6h8v6"/>',
  reset: '<path d="M4 4v6h6"/><path d="M5.6 15a7 7 0 1 0 1.5-7.4L4 10"/>',
  refresh: '<path d="M20 4v6h-6"/><path d="M18.4 15a7 7 0 1 1-1.5-7.4L20 10"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l8-8M16 7l3 3"/>',
  book: '<path d="M5 4.5h11.5A2.5 2.5 0 0 1 19 7v13H7.5A2.5 2.5 0 0 1 5 17.5z"/><path d="M5 17.5A2.5 2.5 0 0 1 7.5 15H19"/>',
  columns: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M12 4v16"/>',
  rows: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 12h18"/>',
  sidebar: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/>',
  external: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  alert: '<path d="M12 3.5l9.5 16.5h-19z"/><path d="M12 10v4.5M12 17.2v.3"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.8v.3"/>',
  lock: '<rect x="5" y="11" width="14" height="9.5" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.3-4.3"/>',
  terminal: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9l3 3-3 3M13 15h4"/>',
  monitor: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
  code: '<path d="M9 7l-5 5 5 5M15 7l5 5-5 5"/>',
  eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/>',
  flag: '<path d="M5 21V4M5 4.5h12l-2.2 4 2.2 4H5"/>',
  layers: '<path d="M12 3.5l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
  'chevron-down': '<path d="M6 9l6 6 6-6"/>',
  'chevron-right': '<path d="M9 6l6 6-6 6"/>',
  logout: '<path d="M14 4h5v16h-5M10 8l-4 4 4 4M6 12h10"/>',
  download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
  target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".6" fill="currentColor"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.4 2.4c-.7.3-1 .9-1 1.7M12 16.8v.3"/>',
  bug: '<rect x="7" y="8" width="10" height="12" rx="5"/><path d="M12 12v8M3.5 13H7M17 13h3.5M5 7.5l2.5 2M19 7.5l-2.5 2M9 4.5l1.5 2.5M15 4.5L13.5 7"/>',
  grid: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 20.5c1.2-4 4.3-6 8-6s6.8 2 8 6"/>',
  github: '<path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
};
document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${Object.entries(ICONS).map(([k, v]) => `<symbol id="i-${k}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${v}</symbol>`).join('')}</svg>`);
const icon = (name, cls = '') => `<svg class="i ${cls}" aria-hidden="true"><use href="#i-${name}"/></svg>`;

const plural = (n, word) => `${n} ${word}`;
const pct = (a, b) => (b ? Math.round((100 * a) / b) : 0);

async function api(path, body) {
  if (STATIC) return staticApi(path, body);
  const res = await fetch(path, body === undefined ? {} : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && !path.includes('/login')) { location.hash = '#/login'; throw new Error(data.error ?? 'Chưa đăng nhập'); }
  if (!res.ok) throw new Error(data.error ?? `HTTP ${res.status}`);
  return data;
}

let me = null;

// ---------- Shell ----------
const NAV = [
  ['#/', 'Lộ trình', (h) => h === '#/' || h.startsWith('#/ex/') || h === '#/start'],
  ['#/syntax', 'Sổ tay cú pháp', (h) => h.startsWith('#/syntax')],
  ['#/about', 'Giới thiệu', (h) => h === '#/about'],
  ['#/setup', 'Cài trên máy', (h) => h === '#/setup'],
];

async function header() {
  const who = document.getElementById('who');
  const nav = document.getElementById('nav');
  const hash = location.hash || '#/';
  if (!me) { who.innerHTML = ''; nav.innerHTML = ''; return; }
  nav.innerHTML = NAV.map(([href, label, active]) => `<a href="${href}" ${active(hash) ? 'aria-current="page"' : ''}>${label}</a>`).join('');
  if (STATIC) {
    who.innerHTML = `<span class="demo-pill" title="Bản demo chạy được các bài TypeScript ngay trong trình duyệt. Bài Playwright cần cài trên máy.">Bản demo</span>
      <a class="btn btn-sm btn-quiet" href="/app/" target="mini-ops">${icon('monitor')}Mini Ops</a>`;
    return;
  }
  who.innerHTML = `<span class="who-name">${icon('user')}${esc(me.displayName)}</span><button class="btn btn-sm btn-quiet" id="logout" type="button">${icon('logout')}<span>Đăng xuất</span></button>`;
  document.getElementById('logout').onclick = async () => { await api('/api/logout', {}); me = null; location.hash = '#/login'; };
}

const navToggle = document.getElementById('navToggle');
navToggle.addEventListener('click', () => {
  const open = document.body.classList.toggle('nav-open');
  navToggle.setAttribute('aria-expanded', String(open));
});
window.addEventListener('hashchange', () => { document.body.classList.remove('nav-open'); navToggle.setAttribute('aria-expanded', 'false'); });

function setPage(kind, html) {
  document.body.dataset.page = kind;
  view.innerHTML = html;
}

// ---------- Auth (local platform only) ----------
function renderAuth(mode = 'login') {
  const login = mode === 'login';
  setPage('auth', `
    <section class="auth">
      <div class="auth-aside">
        <span class="eyebrow">Nền tảng luyện tập</span>
        <h2>Học automation test bằng cách viết test thật.</h2>
        <p>194 bài tập, chấm bằng test ẩn, lỗi giải thích bằng tiếng Việt. Tài khoản chỉ để lưu tiến độ trên chính máy này.</p>
        <ul class="tick-list">
          <li>${icon('check')}Chạy Playwright thật trên Chromium</li>
          <li>${icon('check')}Xem lại mọi lần chạy, kèm ảnh chụp và trace</li>
          <li>${icon('check')}Dữ liệu nằm trong <code>platform/data/</code>, không gửi đi đâu</li>
        </ul>
      </div>
      <div class="auth-card">
        <h1>${login ? 'Đăng nhập' : 'Tạo tài khoản'}</h1>
        <p class="muted">${login ? 'Tiếp tục từ bài bạn đang làm.' : 'Chỉ mất vài giây, không cần email.'}</p>
        <form id="f" novalidate>
          ${login ? '' : '<div class="field"><label for="dn">Tên hiển thị</label><input type="text" id="dn" autocomplete="nickname" placeholder="Ví dụ: Thu Hương"></div>'}
          <div class="field"><label for="un">Tên đăng nhập</label><input type="text" id="un" autocomplete="username" required></div>
          <div class="field"><label for="pw">Mật khẩu</label><input type="password" id="pw" autocomplete="${login ? 'current-password' : 'new-password'}" required></div>
          <p class="form-error" id="err" role="alert"></p>
          <button class="btn btn-primary btn-block" type="submit">${login ? 'Đăng nhập' : 'Tạo tài khoản'}</button>
        </form>
        <p class="auth-switch">${login ? 'Chưa có tài khoản?' : 'Đã có tài khoản?'} <a href="#/${login ? 'register' : 'login'}">${login ? 'Tạo mới' : 'Đăng nhập'}</a></p>
      </div>
    </section>`);
  document.getElementById(login ? 'un' : 'dn').focus();
  document.getElementById('f').onsubmit = async (e) => {
    e.preventDefault();
    const button = e.target.querySelector('button[type=submit]');
    button.disabled = true;
    try {
      const value = (id) => document.getElementById(id)?.value ?? '';
      const body = { username: value('un'), password: value('pw'), displayName: login ? undefined : value('dn') };
      await api(login ? '/api/login' : '/api/register', body);
      me = await api('/api/me');
      location.hash = me.startLevel ? '#/' : '#/start';
    } catch (error) {
      document.getElementById('err').textContent = error.message;
    } finally {
      button.disabled = false;
    }
  };
}

// ---------- Catalog helpers ----------
let catalogCache = null;
async function catalog(fresh = false) {
  if (fresh || !catalogCache) catalogCache = await api('/api/catalog');
  return catalogCache;
}
let orderCache = null;
/** Every exercise id in learning order (modules in roadmap order), with its module. */
async function exerciseOrder() {
  orderCache ??= (await catalog()).flatMap((m) => m.exercises.map((e) => ({ id: e.id, module: m.id, title: e.title, moduleTitle: m.title, category: m.category })));
  return orderCache;
}
/** The exercise to continue with: the first one not done, starting at the learner's start module. */
function nextExercise(modules) {
  const active = modules.filter((m) => !m.skipped);
  for (const list of [active, modules]) {
    for (const m of list) for (const e of m.exercises) if (e.status !== 'done') return { ex: e, module: m };
  }
  return null;
}

// ---------- Landing ----------
async function renderLanding() {
  const modules = await catalog();
  const total = modules.reduce((n, m) => n + m.exercises.length, 0);
  let cards = 222;
  try { cards = (await api('/api/syntax')).length; } catch { /* the number is only decoration */ }
  const started = !!me?.startLevel;
  const cta = started ? '#/' : '#/start';
  setPage('landing', `
    <section class="hero container">
      <div class="hero-copy">
        <span class="eyebrow">Khoá thực hành · tiếng Việt · mã nguồn mở</span>
        <h1>Học automation test bằng cách <span class="hl">viết test thật</span>.</h1>
        <p class="lede">${total} bài tập đi từ biến TypeScript đầu tiên tới kiểm thử một ứng dụng vẽ bằng <b>canvas</b>, nơi không có DOM để bám vào. Mỗi bài được chấm bằng test ẩn, và mỗi lỗi được giải thích bằng tiếng Việt.</p>
        <div class="hero-cta">
          <a class="btn btn-primary btn-lg" href="${cta}">${started ? 'Tiếp tục học' : 'Bắt đầu học'}${icon('arrow-right')}</a>
          <a class="btn btn-lg btn-outline" href="#lo-trinh" data-jump="lo-trinh">Xem lộ trình</a>
        </div>
        <dl class="hero-stats">
          <div><dt>${total}</dt><dd>bài tập</dd></div>
          <div><dt>${modules.length}</dt><dd>module</dd></div>
          <div><dt>${cards}</dt><dd>thẻ cú pháp</dd></div>
          <div><dt>3</dt><dd>chặng</dd></div>
        </dl>
      </div>
      ${heroPreview()}
    </section>

    <section class="band">
      <div class="container">
        <div class="section-head">
          <span class="eyebrow">Khác một trang tài liệu ở đâu</span>
          <h2>Bạn không đọc về test. Bạn viết test, và được chấm như trên CI.</h2>
        </div>
        <div class="features">
          <article><span class="feature-no">01</span><h3>Chấm nghiêm như một pipeline</h3><p>Test công khai để bạn biết mục tiêu, bộ test ẩn với dữ liệu khác để không “học tủ”, luật trên code để luyện đúng kỹ thuật. Bài về test chập chờn phải pass nhiều lần liên tiếp.</p></article>
          <article><span class="feature-no">02</span><h3>Lỗi được dịch, không chỉ được in</h3><p>Lỗi TypeScript và Playwright được giải thích bằng tiếng Việt, kèm gợi ý sửa và nút nhảy tới đúng dòng. Thông báo gốc tiếng Anh vẫn ở đó để bạn quen dần.</p></article>
          <article><span class="feature-no">03</span><h3>Một ứng dụng thật để test</h3><p>Mini Ops là ứng dụng mẫu không có <code>data-testid</code>: lưới vẽ bằng canvas, dữ liệu qua WebSocket, phân quyền theo role, dialog có spinner. Đúng những thứ làm test ngoài đời khó.</p></article>
        </div>
      </div>
    </section>

    <section class="container section" id="lo-trinh">
      <div class="section-head">
        <span class="eyebrow">Lộ trình</span>
        <h2>Ba chặng, mỗi chặng xây trên chặng trước.</h2>
        <p class="muted">Đã biết phần nào thì bỏ qua phần đó: bạn chọn điểm bắt đầu theo những gì mình đã biết.</p>
      </div>
      <ol class="track-columns">${['A', 'B', 'C'].map((cat) => {
        const list = modules.filter((m) => m.category === cat);
        const n = list.reduce((s, m) => s + m.exercises.length, 0);
        return `<li class="track-col track-${cat}">
          <header><span class="track-badge">${cat}</span><div><b>${TRACKS[cat].name}</b><small>${TRACKS[cat].lead} · ${n} bài</small></div></header>
          <p>${TRACKS[cat].text}</p>
          <ol class="mini-modules">${list.map((m) => `<li><span class="mono">${m.id}</span>${esc(m.title)}</li>`).join('')}</ol>
        </li>`;
      }).join('')}</ol>
    </section>

    <section class="band band-ink">
      <div class="container">
        <div class="section-head">
          <span class="eyebrow">Một bài tập</span>
          <h2>Đọc, viết, chạy, sửa. Lặp lại cho tới khi xanh.</h2>
        </div>
        <ol class="loop">
          <li><span>${icon('book')}</span><h3>Đọc lý thuyết</h3><p>Thẻ cú pháp cho từng lệnh của bài, có ví dụ sửa và chạy ngay trong trang.</p></li>
          <li><span>${icon('code')}</span><h3>Viết code</h3><p>Editor tô màu cú pháp, đề bài nằm cạnh. Code tự lưu, mở bằng VS Code nếu muốn.</p></li>
          <li><span>${icon('play')}</span><h3>Chạy và đọc kết quả</h3><p>Từng test, từng step, ảnh chụp màn hình, trace. Lỗi được giải thích và trỏ tới dòng.</p></li>
          <li><span>${icon('flag')}</span><h3>Sang bài tiếp</h3><p>Xanh hết, kể cả kiểm tra ẩn, thì bài hoàn thành và lộ trình tự chuyển bài.</p></li>
        </ol>
      </div>
    </section>

    <section class="container section closing">
      <div>
        <h2>Bắt đầu từ chỗ bạn đang đứng.</h2>
        <p class="muted">Năm điểm xuất phát, từ “chưa biết lập trình” tới “đã biết Playwright”. Đổi lúc nào cũng được.</p>
      </div>
      <a class="btn btn-primary btn-lg" href="${cta}">${started ? 'Mở lộ trình của bạn' : 'Chọn điểm bắt đầu'}${icon('arrow-right')}</a>
    </section>
    ${footerHtml()}`);
}

function heroPreview() {
  return `<div class="hero-art" aria-hidden="true">
    <div class="preview-window">
      <div class="pw-bar"><i></i><i></i><i></i><span>exercise.spec.ts</span></div>
      <pre class="pw-code"><code><span class="t-k">test</span>(<span class="t-s">'mở đúng đơn trên lưới canvas'</span>, <span class="t-k">async</span> ({ page }) => {
  <span class="t-k">await</span> page.<span class="t-f">goto</span>(<span class="t-s">'/'</span>);
  <span class="t-k">const</span> grid = page.<span class="t-f">locator</span>(<span class="t-s">'.canvas-sheet canvas'</span>);
  <span class="t-k">await</span> grid.<span class="t-f">click</span>({ position: { x: <span class="t-n">120</span>, y: <span class="t-n">65</span> } });
  <span class="t-k">await</span> <span class="t-f">expect</span>(page.<span class="t-f">getByText</span>(<span class="t-s">'SO-10003'</span>))
    .<span class="t-f">toBeVisible</span>();
});</code></pre>
    </div>
    <div class="preview-result">
      <div class="pr-verdict">${icon('check')}<b>PASS</b><span>2,4 s</span></div>
      <ul>
        <li>${icon('check')}Test công khai <span>1/1</span></li>
        <li>${icon('check')}Bộ test ẩn <span>3/3</span></li>
        <li>${icon('check')}Luật trên code <span>2/2</span></li>
      </ul>
    </div>
    <div class="preview-explain">
      <span class="pe-label">Giải thích lỗi</span>
      <p><b>Locator khớp 2 phần tử.</b> Playwright ở chế độ strict nên không biết bấm vào cái nào.</p>
      <p class="pe-hint">Thu hẹp phạm vi: <code>.filter({ hasText })</code> hoặc tìm trong một vùng cha.</p>
    </div>
  </div>`;
}

function footerHtml() {
  return `<footer class="site-footer"><div class="container">
    <span class="brand-mark small" aria-hidden="true">L<i></i></span>
    <p>Learn Automation · một dự án học tập mã nguồn mở. Giao diện viết bằng JavaScript thuần, TypeScript biên dịch ngay trong trình duyệt, test chạy bằng Playwright.</p>
    <a class="btn btn-sm btn-quiet" href="${REPO_URL}" target="_blank" rel="noopener">${icon('github')}GitHub</a>
  </div></footer>`;
}

// ---------- Start level ----------
async function renderStart() {
  const modules = await catalog();
  const order = modules.map((m) => m.id);
  setPage('start', `
    <section class="container narrow start">
      <span class="eyebrow">Điểm xuất phát</span>
      <h1>Bạn muốn bắt đầu từ đâu?</h1>
      <p class="lede">Chọn theo những gì bạn đã biết. Các module trước điểm bắt đầu được đánh dấu “Bỏ qua” nhưng vẫn mở để xem và làm lại. Đổi lúc nào cũng được.</p>
      <ol class="levels">${LEVELS.map((l, i) => {
        const at = order.indexOf(l.id);
        const left = modules.slice(at).reduce((n, m) => n + m.exercises.length, 0);
        const current = me.startLevel === l.id;
        return `<li><button class="level ${current ? 'is-current' : ''}" type="button" data-level="${l.id}" ${current ? 'aria-current="true"' : ''}>
          <span class="level-step">${i + 1}</span>
          <span class="level-body"><strong>${esc(l.title)}</strong><span>${esc(l.text)}</span></span>
          <span class="level-meta"><span class="mono">${l.id}</span><small>${left} bài</small></span>
          ${current ? `<span class="level-current">${icon('check')}Đang chọn</span>` : icon('arrow-right', 'level-go')}
        </button></li>`;
      }).join('')}</ol>
    </section>`);
  for (const button of view.querySelectorAll('[data-level]')) {
    button.onclick = async () => {
      button.classList.add('is-busy');
      await api('/api/start-level', { level: button.dataset.level });
      me = await api('/api/me');
      catalogCache = null;
      location.hash = '#/';
    };
  }
}

// ---------- Dashboard / roadmap ----------
async function renderCatalog() {
  const modules = await catalog(true);
  orderCache = null;
  const all = modules.flatMap((m) => m.exercises);
  const done = all.filter((e) => e.status === 'done').length;
  const active = modules.filter((m) => !m.skipped);
  const activeAll = active.flatMap((m) => m.exercises);
  const activeDone = activeAll.filter((e) => e.status === 'done').length;
  const modulesDone = modules.filter((m) => m.exercises.length && m.exercises.every((e) => e.status === 'done')).length;
  const next = nextExercise(modules);
  const startModule = modules.find((m) => m.id === me.startLevel);
  const p = pct(activeDone, activeAll.length);

  setPage('dashboard', `
    <section class="container dash">
      <header class="dash-head">
        <div>
          <span class="eyebrow">${STATIC ? 'Bản demo · tiến độ lưu trong trình duyệt này' : `Xin chào, ${esc(me.displayName)}`}</span>
          <h1>Lộ trình của bạn</h1>
          <p class="muted">Điểm bắt đầu: <b>${esc(me.startLevel ?? 'chưa chọn')}</b>${startModule ? ` · ${esc(startModule.title)}` : ''}</p>
        </div>
        <a class="btn btn-outline" href="#/start">Đổi điểm bắt đầu</a>
      </header>

      <div class="dash-top">
        ${next ? `<a class="continue" href="#/ex/${next.ex.id}">
          <span class="eyebrow">${done ? 'Tiếp tục' : 'Bài đầu tiên của bạn'}</span>
          <span class="continue-title"><span class="mono">${next.ex.id}</span>${esc(next.ex.title)}</span>
          <span class="continue-meta"><span class="track-dot track-${next.module.category}">${next.module.category}</span>${esc(next.module.id)} · ${esc(next.module.title)} <span class="sep"></span> ${KIND[next.ex.kind]}</span>
          <span class="btn btn-primary">${next.ex.status === 'started' ? 'Làm tiếp' : 'Mở bài'}${icon('arrow-right')}</span>
        </a>` : `<div class="continue done"><span class="eyebrow">Hoàn thành</span><span class="continue-title">Bạn đã làm xong mọi bài đang có.</span><span class="continue-meta">Thử lại một bài Debug, hoặc đọc lại sổ tay cú pháp.</span></div>`}
        <div class="stat-card">
          <div class="ring" style="--p:${p}"><span>${p}<small>%</small></span></div>
          <div><b>${activeDone}/${activeAll.length}</b><span>bài tính từ điểm bắt đầu</span></div>
        </div>
        <dl class="stat-list">
          <div><dt>${done}</dt><dd>bài đã xong, tổng ${all.length}</dd></div>
          <div><dt>${modulesDone}</dt><dd>module hoàn thành</dd></div>
          <div><dt>${all.filter((e) => e.status === 'started').length}</dt><dd>bài đang làm dở</dd></div>
        </dl>
      </div>

      <div class="roadmap">${['A', 'B', 'C'].map((cat) => {
        const list = modules.filter((m) => m.category === cat);
        const exs = list.flatMap((m) => m.exercises);
        const d = exs.filter((e) => e.status === 'done').length;
        return `<section class="track track-${cat}" aria-labelledby="track-${cat}">
          <header class="track-head">
            <span class="track-badge">${cat}</span>
            <div><h2 id="track-${cat}">${TRACKS[cat].name}</h2><p>${TRACKS[cat].text}</p></div>
            <span class="track-count"><b>${d}</b>/${exs.length}</span>
          </header>
          <ol class="modules">${list.map((m) => moduleRow(m, next?.module.id === m.id)).join('')}</ol>
        </section>`;
      }).join('')}</div>
    </section>`);
}

function moduleRow(m, open) {
  const n = m.exercises.length;
  const done = m.exercises.filter((e) => e.status === 'done').length;
  const started = m.exercises.some((e) => e.status !== 'new');
  const state = n && done === n ? 'done' : started ? 'progress' : m.skipped ? 'skipped' : 'new';
  const stateLabel = { done: 'Hoàn thành', progress: 'Đang học', skipped: 'Bỏ qua', new: '' }[state];
  return `<li class="module is-${state}">
    <details ${open ? 'open' : ''}>
      <summary>
        <span class="node" aria-hidden="true">${state === 'done' ? icon('check') : ''}</span>
        <span class="module-main">
          <span class="module-title"><span class="mono">${m.id}</span>${esc(m.title)}${stateLabel ? `<span class="state-tag">${stateLabel}</span>` : ''}</span>
          <span class="module-goal">${esc(m.goal)}</span>
        </span>
        <span class="module-progress">${n ? `<span class="bar"><span style="width:${pct(done, n)}%"></span></span><span class="count">${done}/${n}</span>` : '<span class="count">Sắp có</span>'}</span>
        ${icon('chevron-down', 'chev')}
      </summary>
      ${n ? `<ol class="ex-list">${m.exercises.map((e) => `<li><a class="ex ${e.status}" href="#/ex/${e.id}">
        <span class="ex-state" aria-label="${e.status === 'done' ? 'Đã xong' : e.status === 'started' ? 'Đang làm' : 'Chưa làm'}">${e.status === 'done' ? icon('check') : ''}</span>
        <span class="mono">${e.id}</span><span class="ex-title">${esc(e.title)}</span>
        ${e.needed > 1 && e.status !== 'done' && e.consecutive ? `<span class="ex-streak">${e.consecutive}/${e.needed}</span>` : ''}
        <span class="kind-tag kind-${e.kind}">${KIND[e.kind]}</span></a></li>`).join('')}</ol>` : '<p class="muted pad">Module này đang được viết.</p>'}
    </details>
  </li>`;
}

// ---------- Exercise ----------
let current = null;

async function renderExercise(id) {
  const [ex, order] = await Promise.all([api(`/api/exercise/${id}`), exerciseOrder()]);
  current = ex;
  const info = order.find((o) => o.id === ex.id) ?? { category: ex.id[0], moduleTitle: '' };
  const theory = ex.syntax ?? [];
  const tabs = [...(theory.length ? [['theory', 'Lý thuyết']] : []), ['lesson', 'Đề bài'], ...(ex.visibleSpec ? [['visible', 'Test chấm']] : []), ['checks', 'Luật & kiểm tra ẩn'], ...(STATIC ? [] : [['history', 'Lịch sử']]), ...(ex.reference.length ? [['ref', 'Trong repo thật']] : [])];
  const layout = localStorage.getItem('lac.layout') ?? 'side';
  const lessonHidden = localStorage.getItem('lac.lessonHidden') === '1';
  const hasApp = ex.file !== 'work.ts';
  const tabsHtml = `<div class="tabs" role="tablist" aria-label="Nội dung bài">${tabs.map(([k, t]) => `<button class="tab" type="button" role="tab" data-tab="${k}">${t}</button>`).join('')}</div>`;
  const head = `
    <header class="ex-header">
      <div class="ex-header-row">
        <nav class="crumbs" aria-label="Vị trí"><a href="#/">Lộ trình</a>${icon('chevron-right')}<span class="track-dot track-${info.category}">${info.category}</span><span>${esc(ex.module)} · ${esc(info.moduleTitle)}</span></nav>
        <div class="ex-nav">
          <label class="switch" title="Học xong một bài thì tự mở bài tiếp theo"><input type="checkbox" id="autoNext"><span class="switch-ui"></span>Tự chuyển bài</label>
          <a class="btn btn-sm btn-quiet" id="prevEx" hidden>${icon('arrow-left')}<span>Bài trước</span></a>
          <a class="btn btn-sm btn-quiet" id="nextEx" hidden><span>Bài sau</span>${icon('arrow-right')}</a>
        </div>
      </div>
      <div class="ex-title-row">
        <h1><span class="ex-id">${ex.id}</span>${esc(ex.title)}</h1>
        <span class="kind-tag kind-${ex.kind}" title="${esc(KIND_HINT[ex.kind] ?? '')}">${KIND[ex.kind]}</span>
        ${ex.consecutive > 1 ? `<span class="meta-tag" title="Bài về test ổn định: phải pass nhiều lần liên tiếp">${icon('refresh')}Pass ${ex.consecutive} lần liên tiếp</span>` : ''}
        <span id="status" class="status-pill" role="status"></span>
      </div>
      ${ex.commands.length ? `<div class="cmds" aria-label="Lệnh dùng trong bài">${ex.commands.map((c) => `<span class="cmd"><span class="track-dot track-${c.cat}">${c.cat}</span>${esc(c.name)}</span>`).join('')}</div>` : ''}
    </header>`;

  if (ex.kind === 'Q') {
    setPage('exercise', `<div class="ex-page container">${head}
      <div class="quiz-layout">
        <section class="panel pane-lesson">${tabsHtml}<div class="lesson prose" id="tabbody" role="tabpanel"></div></section>
        <div>${quizHtml(ex)}<div class="result" id="result"></div></div>
      </div></div>`);
  } else {
    setPage('exercise', `<div class="ex-page">${head}
    <div class="workspace layout-${layout} ${lessonHidden ? 'no-lesson' : ''}" id="workspace">
      <section class="pane pane-lesson panel" aria-label="Bài học">
        ${tabsHtml}
        <div class="lesson prose" id="tabbody" role="tabpanel"></div>
      </section>
      <section class="pane pane-editor" aria-label="Editor">
        <div class="editor-head">
          <span class="file-tab">${icon('code')}${esc(ex.file)}</span>
          <div class="editor-actions">
            <button class="btn-icon" id="toggleLesson" type="button" title="Ẩn / hiện bài học" aria-pressed="${!lessonHidden}">${icon('sidebar')}</button>
            <button class="btn-icon" id="toggleLayout" type="button" title="Kết quả bên cạnh / bên dưới">${icon(layout === 'side' ? 'rows' : 'columns')}</button>
            <span class="divider"></span>
            <button class="btn-icon" id="save" type="button" title="Lưu (Ctrl+S)">${icon('save')}</button>
            <button class="btn-icon" id="resetCode" type="button" title="Về file gốc của bài">${icon('reset')}</button>
            ${STATIC ? '' : `<button class="btn-icon" id="reload" type="button" title="Đọc lại file sau khi sửa trong VS Code">${icon('refresh')}</button>
            <a class="btn-icon" id="vscode" href="vscode://file/${encodeURI(String(ex.workspacePath ?? '').replace(/\\/g, '/'))}" title="Mở trong VS Code">${icon('external')}</a>`}
            <button class="btn-icon" id="solution" type="button" title="Lời giải tham khảo: mở sau khi pass bài, hoặc sau 5 lần chạy fail">${icon('key')}</button>
          </div>
        </div>
        <div class="editor"><div class="gutter" id="gutter" aria-hidden="true"></div><textarea class="code" id="code" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Code của bạn"></textarea></div>
        <div class="run-bar">
          <button class="btn btn-run" id="run" type="button" title="Ctrl+Enter">${icon('play')}Chạy</button>
          ${STATIC ? '' : `<button class="btn btn-outline-dark" id="runHeaded" type="button" title="Mở Chromium thật, chạy chậm để quan sát">${icon('eye')}Chạy & xem trình duyệt</button>`}
          <span class="kbd-hint"><kbd>Ctrl</kbd>+<kbd>Enter</kbd> chạy · <kbd>Ctrl</kbd>+<kbd>S</kbd> lưu · <kbd>Tab</kbd> thụt lề</span>
        </div>
      </section>
      <section class="pane pane-result panel" aria-label="Kết quả">
        <div class="result-head">
          <div class="rtabs" role="tablist">
            <button class="rtab active" type="button" role="tab" data-rtab="result">${icon('terminal')}Kết quả</button>
            ${hasApp ? `<button class="rtab" type="button" role="tab" data-rtab="app">${icon('monitor')}Mini Ops</button>` : ''}
          </div>
          <span class="size-info" id="sizeInfo"></span>
          ${hasApp ? `<button class="btn-icon" id="preview" type="button" title="Mở Mini Ops ở tab mới">${icon('external')}</button>` : ''}
        </div>
        <div class="rbody" id="rbody-result">${STATIC && ex.file !== 'work.ts' ? stageHtml() : ''}<div class="result" id="result">${emptyResultHtml(hasApp)}</div></div>
        ${hasApp ? '<div class="rbody" id="rbody-app" hidden><iframe id="appframe" title="Mini Ops" loading="lazy"></iframe></div>' : ''}
      </section>
    </div>
    ${ex.quiz.length ? `<div class="container quiz-after">${quizHtml(ex)}</div>` : ''}</div>`);
  }

  setupWorkspace(ex);
  setupExerciseNav(ex);
  const body = document.getElementById('tabbody');
  const showTab = (key) => {
    for (const t of view.querySelectorAll('.tab')) { const on = t.dataset.tab === key; t.classList.toggle('active', on); t.setAttribute('aria-selected', String(on)); }
    if (key === 'theory') body.innerHTML = theoryHtml(theory);
    if (key === 'lesson') body.innerHTML = markdown(ex.lesson);
    if (key === 'visible') body.innerHTML = `<p class="note">${icon('info')}<span>Test dưới đây chạy trên code của bạn (bạn không sửa file này). Ngoài ra còn một bộ test ẩn với dữ liệu khác.</span></p>${markdown('```ts\n' + ex.visibleSpec + '\n```')}`;
    if (key === 'checks') body.innerHTML = checksHtml(ex);
    if (key === 'history') body.innerHTML = historyHtml(ex);
    if (key === 'ref') body.innerHTML = `<p class="note">${icon('lock')}<span>Chỉ hiện trên máy có tài liệu nội bộ (<code>internal/</code>). Không được publish.</span></p><ul>${ex.reference.map((r) => `<li><code>${esc(r)}</code></li>`).join('')}</ul>`;
    body.scrollTop = 0;
    enhance(body);
  };
  for (const t of view.querySelectorAll('.tab')) t.onclick = () => showTab(t.dataset.tab);
  // A first visit starts with the theory, so someone who knows nothing yet can read before trying.
  showTab(theory.length && !ex.progress ? 'theory' : 'lesson');
  updateStatus(ex.progress, ex);

  if (ex.kind !== 'Q') setupEditor(ex);
  if (ex.quiz.length) setupQuiz(ex);
}

function emptyResultHtml(hasApp) {
  return `<div class="empty-result">
    <div class="empty-art" aria-hidden="true"><span></span><span></span><span></span></div>
    <h3>Chưa chạy lần nào</h3>
    <p>Bấm <b>Chạy</b> hoặc <kbd>Ctrl</kbd>+<kbd>Enter</kbd>. Kết quả từng test, giải thích lỗi và log sẽ hiện ở đây.</p>
    ${STATIC ? (hasApp
      ? `<div class="note">${icon('info')}<span>Bài này chạy ngay trong trình duyệt của bạn, không cần cài gì. Code của bạn điều khiển <b>Mini Ops</b> thật trong khung phía trên kết quả, qua <b>runner trình duyệt</b> (tái hiện API Playwright, không phải Playwright thật; chưa kiểm tra kiểu TypeScript).</span></div>`
      : `<div class="note">${icon('info')}<span>Bài này chạy ngay trong trình duyệt của bạn. Bản demo không kiểm tra kiểu như bản cài trên máy.</span></div>`) : ''}
  </div>`;
}

/** Things every rendered piece of lesson content gets: highlighted snippets. */
function enhance(root) {
  for (const area of root.querySelectorAll('.try-code')) attachHighlighter(area);
}

function updateStatus(progress, ex) {
  const el = document.getElementById('status');
  if (!el) return;
  el.className = 'status-pill';
  if (!progress) { el.classList.add('is-new'); el.textContent = 'Chưa làm'; return; }
  if (progress.done) { el.classList.add('is-done'); el.innerHTML = `${icon('check')}Hoàn thành`; return; }
  el.classList.add('is-progress');
  el.textContent = `Đã chạy ${progress.attempts} lần · ${ex.consecutive > 1 ? `liên tiếp ${progress.consecutive}/${ex.consecutive}` : `${progress.passes} pass`}`;
}

function checksHtml(ex) {
  const req = (ex.rules.require ?? []).map((r) => `<li class="rule rule-req"><span>Bắt buộc</span>${inlineMd(r.vi)}</li>`).join('');
  const forbid = (ex.rules.forbid ?? []).map((r) => `<li class="rule rule-no"><span>Không dùng</span>${inlineMd(r.vi)}</li>`).join('');
  return `<h3>Luật trên code</h3>
    ${req || forbid ? `<ul class="rules">${req}${forbid}</ul>` : '<p class="muted">Bài này không có luật riêng.</p>'}
    <h3>Kiểm tra ẩn</h3>
    <p class="muted">Sau khi test của bạn chạy xong, hệ thống kiểm tra thêm những điều sau. Test pass mà kiểm tra ẩn chưa đạt thì bài vẫn chưa xong.</p>
    <ul class="rules">${ex.checks.map((c) => `<li class="rule rule-check"><span>Kiểm tra</span>${inlineMd(c)}</li>`).join('') || '<li class="muted">Không có.</li>'}</ul>`;
}
const inlineMd = (text) => markdown(text).replace(/^<p>|<\/p>$/g, '');

function historyHtml(ex) {
  if (!ex.history.length) return `<div class="empty-small">${icon('clock')}<p>Chưa chạy lần nào. Mỗi lần chạy được lưu lại ở đây để bạn mở xem lại.</p></div>`;
  return `<ol class="history">${ex.history.map((h) => `<li class="${h.passed ? 'pass' : 'fail'}"><span class="h-mark">${icon(h.passed ? 'check' : 'x')}</span>
    <button class="linkish" type="button" data-run="${h.runId}">${esc(h.at.replace('T', ' ').slice(0, 19))}</button><span class="muted">${esc(h.summary)}</span></li>`).join('')}</ol>`;
}

// ---------- Syntax handbook ----------
const CAT_NAMES = { A: 'TypeScript / JavaScript', B: 'Playwright', C: 'Framework & Canvas' };

/** A short label for the table of contents: the part before " — ", unless that part is only a category word. */
function tocLabel(title) {
  const [head, ...rest] = title.split(' — ');
  const label = /^(Quy ước|Kỹ thuật)$/i.test(head.trim()) && rest.length ? rest.join(' — ') : head;
  return label.length > 48 ? `${label.slice(0, 46)}…` : label;
}
const splitTitle = (title) => { const [head, ...rest] = title.split(' — '); return { head, rest: rest.join(' — ') }; };

/** The theory tab: a short guide, then one card per command the exercise uses. */
function theoryHtml(cards) {
  return `<div class="theory">
    <p class="note">${icon('book')}<span>Đọc các thẻ dưới đây trước khi làm bài. Mỗi thẻ giải thích một lệnh của bài: nó là gì, viết thế nào, ví dụ chạy được và lỗi hay gặp.</span></p>
    ${cards.length > 1 ? `<nav class="theory-toc" aria-label="Các thẻ trong bài">${cards.map((c) => `<a href="#card-${c.id}" data-jump="card-${c.id}"><span class="track-dot track-${c.cat}">${c.cat}</span>${esc(tocLabel(c.title))}</a>`).join('')}</nav>` : ''}
    ${cards.map(cardHtml).join('')}
  </div>`;
}

function cardHtml(card) {
  const { head, rest } = splitTitle(card.title);
  return `<article class="syntax-card" id="card-${card.id}">
    <header><span class="track-dot track-${card.cat}">${card.cat}</span><h2><code class="card-name">${esc(head)}</code>${rest ? `<span>${esc(rest)}</span>` : ''}</h2></header>
    ${card.summary ? `<p class="card-summary">${esc(card.summary)}</p>` : ''}
    <div class="card-body">${markdown(card.md).replace(/<(\/?)h2>/g, '<$1h3>')}</div>
    ${card.related?.length ? `<p class="card-related"><span>Liên quan</span>${card.related.map((r) => `<a href="#/syntax/${r}">${esc(r)}</a>`).join('')}</p>` : ''}
  </article>`;
}

async function renderSyntaxIndex() {
  const cards = await api('/api/syntax');
  setPage('syntax', `<section class="container syntax-page">
    <header class="syntax-hero">
      <span class="eyebrow">Sổ tay cú pháp</span>
      <h1>Mọi lệnh trong khoá, giải thích cho người mới.</h1>
      <p class="lede">${cards.length} thẻ: là gì, viết thế nào, ví dụ chạy được ngay trong trang, và lỗi hay gặp.</p>
      <div class="search">${icon('search')}<input type="search" id="syntaxSearch" placeholder="Tìm lệnh, ví dụ typeof, map, getByRole, toPass…" aria-label="Tìm lệnh"><kbd>/</kbd></div>
      <div class="filters" role="group" aria-label="Lọc theo nhóm">
        <button class="filter is-on" type="button" data-cat="">Tất cả <span>${cards.length}</span></button>
        ${['A', 'B', 'C'].map((c) => `<button class="filter" type="button" data-cat="${c}"><span class="track-dot track-${c}">${c}</span>${CAT_NAMES[c]} <span>${cards.filter((x) => x.cat === c).length}</span></button>`).join('')}
      </div>
    </header>
    <p class="result-count" id="syntaxCount" aria-live="polite"></p>
    ${['A', 'B', 'C'].map((cat) => `<section class="syntax-group" data-group="${cat}">
      <h2><span class="track-badge sm track-${cat}">${cat}</span>${CAT_NAMES[cat]}</h2>
      <div class="syntax-list">${cards.filter((c) => c.cat === cat).map((c) => { const { head, rest } = splitTitle(c.title); return `<a class="syntax-item" href="#/syntax/${c.id}" data-cat="${cat}" data-text="${esc((c.title + ' ' + c.summary + ' ' + c.id).toLowerCase())}"><code>${esc(head)}</code><span class="si-rest">${esc(rest || c.summary)}</span></a>`; }).join('') || '<span class="muted">Chưa có thẻ.</span>'}</div>
    </section>`).join('')}
    <div class="empty-small" id="syntaxEmpty" hidden>${icon('search')}<p>Không có thẻ nào khớp. Thử một từ ngắn hơn, ví dụ <code>wait</code> thay vì <code>waitForTimeout</code>.</p></div>
  </section>${footerHtml()}`);
  const search = document.getElementById('syntaxSearch');
  let cat = '';
  const apply = () => {
    const q = search.value.trim().toLowerCase();
    let shown = 0;
    for (const item of view.querySelectorAll('.syntax-item')) {
      item.hidden = (!!q && !item.dataset.text.includes(q)) || (!!cat && item.dataset.cat !== cat);
      if (!item.hidden) shown += 1;
    }
    for (const g of view.querySelectorAll('.syntax-group')) g.hidden = !g.querySelector('.syntax-item:not([hidden])');
    document.getElementById('syntaxCount').textContent = q || cat ? `${shown} thẻ khớp` : '';
    document.getElementById('syntaxEmpty').hidden = shown > 0;
  };
  search.oninput = apply;
  for (const f of view.querySelectorAll('.filter')) {
    f.onclick = () => { cat = f.dataset.cat; for (const x of view.querySelectorAll('.filter')) x.classList.toggle('is-on', x === f); apply(); };
  }
  search.focus();
}

async function renderSyntaxCard(id) {
  const card = await api(`/api/syntax/${id}`);
  setPage('syntax-card', `<section class="container narrow syntax-single">
    <nav class="crumbs" aria-label="Vị trí"><a href="#/syntax">Sổ tay cú pháp</a>${icon('chevron-right')}<span>${esc(CAT_NAMES[card.cat] ?? card.cat)}</span></nav>
    ${cardHtml(card)}
  </section>`);
  enhance(view);
}

// "Thử ngay" and its reset button, wherever a runnable snippet is shown; copy buttons on code blocks.
document.addEventListener('click', async (e) => {
  const run = e.target.closest?.('.try-run');
  const reset = e.target.closest?.('.try-reset');
  const jump = e.target.closest?.('[data-jump]');
  const copy = e.target.closest?.('[data-copy]');
  if (jump) { e.preventDefault(); document.getElementById(jump.dataset.jump)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
  if (copy) {
    const text = copy.closest('.code-block').querySelector('code').textContent;
    try { await navigator.clipboard.writeText(text); copy.textContent = 'Đã chép'; } catch { copy.textContent = 'Không chép được'; }
    setTimeout(() => { copy.textContent = 'Chép'; }, 1600);
    return;
  }
  if (!run && !reset) return;
  const box = (run ?? reset).closest('.try-snippet');
  const area = box.querySelector('.try-code');
  const outEl = box.querySelector('.try-out');
  if (reset) { area.value = reset.dataset.original.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'); area.__paint?.(); outEl.hidden = true; return; }
  run.disabled = true;
  outEl.hidden = false;
  outEl.className = 'try-out is-running';
  outEl.textContent = 'Đang chạy… (lần đầu cần tải TypeScript, vài giây)';
  const { lines, error } = await runSnippet(area.value);
  outEl.className = 'try-out';
  outEl.textContent = [...lines, ...(error ? [`✘ ${error}`] : []), ...(!lines.length && !error ? ['(không có gì được in ra, thêm console.log(...) để xem giá trị)'] : [])].join('\n');
  if (error) outEl.classList.add('try-error');
  run.disabled = false;
});
document.addEventListener('keydown', (e) => {
  if (e.target.classList?.contains('try-code') && e.key === 'Tab') { e.preventDefault(); e.target.setRangeText('  ', e.target.selectionStart, e.target.selectionEnd, 'end'); e.target.__paint?.(); }
  if (e.target.classList?.contains('try-code') && e.key === 'Enter' && e.ctrlKey) { e.preventDefault(); e.target.closest('.try-snippet').querySelector('.try-run').click(); }
  if (e.key === '/' && !/INPUT|TEXTAREA/.test(document.activeElement?.tagName ?? '')) {
    const search = document.getElementById('syntaxSearch');
    if (search) { e.preventDefault(); search.focus(); }
  }
});

document.addEventListener('click', async (e) => {
  const run = e.target.closest?.('[data-run]');
  if (run && current) {
    const result = await api(`/api/run?exercise=${current.id}&run=${encodeURIComponent(run.dataset.run)}`);
    showResult(result, null);
  }
  const jump = e.target.closest?.('[data-line]');
  if (jump) gotoLine(Number(jump.dataset.line));
});

function setupWorkspace(ex) {
  const ws = document.getElementById('workspace');
  if (!ws) return;
  const layoutBtn = document.getElementById('toggleLayout');
  layoutBtn.onclick = () => {
    const next = ws.classList.contains('layout-side') ? 'below' : 'side';
    ws.classList.remove('layout-side', 'layout-below');
    ws.classList.add(`layout-${next}`);
    layoutBtn.innerHTML = icon(next === 'side' ? 'rows' : 'columns');
    localStorage.setItem('lac.layout', next);
    showSize();
  };
  const lessonBtn = document.getElementById('toggleLesson');
  lessonBtn.onclick = () => {
    ws.classList.toggle('no-lesson');
    const hidden = ws.classList.contains('no-lesson');
    lessonBtn.setAttribute('aria-pressed', String(!hidden));
    localStorage.setItem('lac.lessonHidden', hidden ? '1' : '0');
    showSize();
  };
  const pane = ws.querySelector('.pane-result');
  // The workspace fills the window below the exercise header, whatever height that header wraps to.
  const fit = () => { const h = document.querySelector('.ex-header')?.offsetHeight ?? 150; ws.style.setProperty('--ex-head', `${h}px`); };
  fit();
  window.addEventListener('resize', fit);
  const showSize = () => {
    const r = pane.getBoundingClientRect();
    const el = document.getElementById('sizeInfo');
    if (el) { el.textContent = `${Math.round(r.width)} × ${Math.round(r.height)}`; el.title = 'Kích thước khung kết quả: toạ độ canvas phụ thuộc vào nó'; }
  };
  window.addEventListener('resize', showSize);
  showSize();

  let appLoaded = false;
  const loadApp = async () => {
    const frame = document.getElementById('appframe');
    if (!frame) return;
    const { url } = await api(`/api/exercise/${ex.id}/preview`, {});
    frame.src = url;
    appLoaded = true;
  };
  for (const b of ws.querySelectorAll('.rtab')) {
    b.onclick = async () => {
      showResultTab(b.dataset.rtab);
      if (b.dataset.rtab === 'app' && !appLoaded) await loadApp();
    };
  }
  document.getElementById('preview')?.addEventListener('click', async () => {
    const { url } = await api(`/api/exercise/${ex.id}/preview`, {});
    window.open(url, 'mini-ops');
  });
  window.__reloadApp = loadApp;
}

/** Switch the right-hand pane between the run result and the live app. */
function showResultTab(name) {
  for (const b of document.querySelectorAll('.rtab')) { const on = b.dataset.rtab === name; b.classList.toggle('active', on); b.setAttribute('aria-selected', String(on)); }
  for (const body of document.querySelectorAll('.rbody')) body.hidden = body.id !== `rbody-${name}`;
}

function setupEditor(ex) {
  const code = document.getElementById('code');
  const gutter = document.getElementById('gutter');
  code.value = ex.code;
  attachHighlighter(code);
  let marks = {};
  const paint = () => {
    const n = code.value.split('\n').length;
    gutter.innerHTML = Array.from({ length: n }, (_, i) => {
      const m = marks[i + 1];
      return m ? `<span class="${m}">${i + 1}</span>` : String(i + 1);
    }).join('\n');
    gutter.scrollTop = code.scrollTop;
  };
  const repaint = () => { code.__paint?.(); paint(); };
  window.__mark = (next) => { marks = next; paint(); };
  code.addEventListener('input', paint);
  code.addEventListener('scroll', () => { gutter.scrollTop = code.scrollTop; });
  code.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const { selectionStart: s, selectionEnd: t } = code;
      code.setRangeText('  ', s, t, 'end');
      repaint();
    }
    if (e.key === 'Enter' && e.ctrlKey) { e.preventDefault(); doRun(false); }
    if (e.key === 's' && e.ctrlKey) { e.preventDefault(); save(); }
  });
  paint();

  const save = async () => { await api(`/api/exercise/${ex.id}/save`, { code: code.value }); flash('Đã lưu.'); };
  document.getElementById('save').onclick = save;
  document.getElementById('run').onclick = () => doRun(false);
  document.getElementById('runHeaded')?.addEventListener('click', () => doRun(true));
  if (!STATIC) document.getElementById('reload').onclick = async () => { const fresh = await api(`/api/exercise/${ex.id}`); code.value = fresh.code; repaint(); flash('Đã tải lại nội dung file.'); };
  document.getElementById('resetCode').onclick = async () => {
    if (!confirm('Thay code hiện tại bằng file gốc của bài? Code của bạn sẽ mất.')) return;
    const { code: starter } = await api(`/api/exercise/${ex.id}/reset`, {});
    code.value = starter; repaint();
  };
  if (!STATIC) document.getElementById('vscode').onclick = () => save();
  document.getElementById('solution').onclick = async () => {
    const demoOnly = false;
    const unlocked = demoOnly || ex.canUnlock || (current.progress && (current.progress.done || current.progress.fails >= 5));
    if (!unlocked) {
      const fails = current.progress?.fails ?? 0;
      return flash(`Lời giải mở sau khi bạn pass bài, hoặc sau 5 lần chạy fail (bạn đã fail ${fails}/5 lần).`, 'lock');
    }
    const question = demoOnly
      ? 'Bài Playwright này không chạy được trên bản demo. Xem lời giải tham khảo? Hãy thử tự viết trước, rồi so sánh.'
      : 'Xem lời giải tham khảo? Hãy thử tự làm trước, vì bạn học được nhiều nhất khi tự sửa lỗi.';
    if (!confirm(question)) return;
    try {
      const { solution } = await api(`/api/exercise/${ex.id}/solution`, {});
      showResultTab('result');
      document.getElementById('result').innerHTML = `<section class="r-section solution">
        <h4>${icon('key')}Lời giải tham khảo</h4>
        <p class="muted">Đây là một cách làm đúng, không phải cách duy nhất. So sánh với code của bạn và tìm chỗ khác nhau.</p>
        ${markdown('```ts\n' + solution + '\n```')}
        <button class="btn btn-outline" id="useSolution" type="button">${icon('copy')}Chép vào editor</button></section>`;
      document.getElementById('useSolution').onclick = () => {
        if (!confirm('Thay code trong editor bằng lời giải? Code hiện tại của bạn sẽ mất.')) return;
        code.value = solution; repaint();
      };
      reveal();
    } catch (error) {
      flash(error.message, 'alert');
    }
  };

  async function doRun(headed) {
    showResultTab('result');
    const runBtn = document.getElementById('run');
    const headedBtn = document.getElementById('runHeaded') ?? { disabled: false };
    runBtn.disabled = headedBtn.disabled = true;
    runBtn.innerHTML = '<span class="spinner"></span>Đang chạy…';
    document.getElementById('result').innerHTML = runningHtml(ex);
    reveal();
    try {
      const { result, progress } = STATIC
        ? (ex.file === 'work.ts' ? await runStaticA(ex, code.value) : await runStaticPW(ex, code.value))
        : await api(`/api/exercise/${ex.id}/run`, { code: code.value, headed });
      const before = current.progress;
      current.progress = progress;
      afterProgress(ex, before, progress, result.passed);
      ex.canUnlock = progress.done || progress.fails >= 5;
      updateStatus(progress, ex);
      showResult(result, progress);
    } catch (error) {
      document.getElementById('result').innerHTML = `<section class="r-section is-error"><h4>${icon('alert')}Không chạy được</h4><p>${esc(error.message)}</p><p class="muted">${STATIC ? 'Thử bấm Chạy lại hoặc tải lại trang.' : 'Thử bấm Chạy lại. Nếu vẫn lỗi, kiểm tra terminal đang chạy server luyện tập.'}</p></section>`;
    } finally {
      runBtn.disabled = headedBtn.disabled = false;
      runBtn.innerHTML = `${icon('play')}Chạy`;
    }
  }
}

function runningHtml(ex) {
  const steps = ex.file === 'work.ts'
    ? ['Kiểm tra luật trên code', 'Biên dịch TypeScript', 'Chạy test công khai và test ẩn']
    : STATIC
      ? ['Kiểm tra luật trên code', 'Biên dịch TypeScript', 'Mở Mini Ops trong khung phía trên, chạy test', 'Kiểm tra ẩn trên ứng dụng']
      : ['Kiểm tra luật trên code', 'Biên dịch TypeScript', 'Mở Chromium, chạy Playwright', 'Kiểm tra ẩn trên ứng dụng'];
  return `<div class="running" role="status"><h4><span class="spinner dark"></span>Đang chạy</h4>
    <ol>${steps.map((s, i) => `<li style="--d:${i * 0.9}s">${s}</li>`).join('')}</ol></div>`;
}

/** The browser stage of a Playwright exercise: the Mini Ops pages the learner's code drives. */
function stageHtml() {
  return `<section class="pw-stage" id="pwStage" hidden aria-label="Trình duyệt mô phỏng">
    <div class="pw-stage__bar"><span class="pw-stage__dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="pw-stage__url"></span><span class="pw-stage__badge" title="Runner trình duyệt: tái hiện API Playwright bằng sự kiện DOM. Không phải Playwright thật.">runner trình duyệt</span></div>
    <div class="pw-stage__pages"></div></section>`;
}

let kitCache;
const loadKit = () => (kitCache ??= fetch('/data/kit.json').then((r) => { if (!r.ok) throw new Error(`Không tải được kit (HTTP ${r.status})`); return r.json(); }));

/** Static demo, category B/C: run Playwright-style in the page, against Mini Ops in an iframe. */
async function runStaticPW(ex, code, stageEl = document.getElementById('pwStage')) {
  await api(`/api/exercise/${ex.id}/save`, { code });
  const [data, kit] = await Promise.all([api(`/api/exercise/${ex.id}/data`), loadKit()]);
  if (stageEl) { stageEl.hidden = false; stageEl.querySelector('.pw-stage__pages').replaceChildren(); }
  const result = await runPlaywright(data, code, { kit, stage: stageEl });
  const progress = await api(`/api/exercise/${ex.id}/record`, { passed: result.passed });
  return { result, progress };
}

// For the platform's own end-to-end check (scripts/browser-run-check.mjs): run any exercise with any code.
if (STATIC) {
  window.__lacSelfTest = async (id, code) => {
    const data = await api(`/api/exercise/${id}/data`);
    if (data.file === 'work.ts') return runInBrowser(data, code);
    const host = document.createElement('section');
    host.className = 'pw-stage';
    host.innerHTML = '<div class="pw-stage__bar"><span class="pw-stage__url"></span></div><div class="pw-stage__pages"></div>';
    document.body.append(host);
    try { return await runPlaywright(data, code, { kit: await loadKit(), stage: host }); } finally { host.remove(); }
  };
}

/** Static demo, category A: run in the page and keep progress in this browser. */
async function runStaticA(ex, code) {
  await api(`/api/exercise/${ex.id}/save`, { code });
  const data = await api(`/api/exercise/${ex.id}/data`);
  const result = await runInBrowser(data, code);
  const progress = await api(`/api/exercise/${ex.id}/record`, { passed: result.passed });
  return { result, progress };
}

function gotoLine(line) {
  const code = document.getElementById('code');
  if (!code || !line) return;
  const lines = code.value.split('\n');
  const start = lines.slice(0, line - 1).join('\n').length + (line > 1 ? 1 : 0);
  code.focus();
  code.setSelectionRange(start, start + (lines[line - 1] ?? '').length);
  code.scrollTop = Math.max(0, (line - 5) * 21);
}

/** Bring the result area into view: the learner should never have to hunt for the outcome. */
function reveal() {
  document.getElementById('result')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function flash(text, kind = 'check') {
  const el = document.getElementById('result');
  if (!el) return;
  el.querySelector('.flash')?.remove();
  el.insertAdjacentHTML('afterbegin', `<div class="flash flash-${kind}" role="status">${icon(kind)}${esc(text)}</div>`);
  reveal();
  setTimeout(() => el.querySelector('.flash')?.remove(), 2600);
}

const lineLink = (line) => (line ? `<button class="line-link" type="button" data-line="${line}">dòng ${line}</button>` : '');

function explainHtml(x, original, line) {
  return `<div class="explain"><div class="explain-head"><span class="label">${esc(x.label)}</span>${lineLink(line)}</div>
    <p>${esc(x.vi)}</p><p class="hint">${icon('target')}<span>${esc(x.hint)}</span></p>
    ${original ? `<details><summary>Thông báo gốc (tiếng Anh)</summary><pre><code>${esc(original)}</code></pre></details>` : ''}</div>`;
}

function stepsHtml(steps) {
  if (!steps?.length) return '';
  return `<ul class="steps">${steps.map((s) => `<li class="${s.status === 'failed' ? 'ko' : 'ok'}"><span class="s-mark">${icon(s.status === 'failed' ? 'x' : 'check')}</span><span>${esc(s.title)} <span class="muted">${s.durationMs} ms</span>${s.error ? `<span class="s-err">${esc(s.error)}</span>` : ''}</span>${stepsHtml(s.steps)}</li>`).join('')}</ul>`;
}

function showResult(result, progress) {
  const marks = {};
  for (const c of result.compile) marks[c.line] = 'bad';
  for (const w of result.warnings) marks[w.line] ??= 'warn';
  for (const t of result.tests) if (t.error?.line && !t.hidden) marks[t.error.line] = 'bad';
  window.__mark?.(marks);

  const needed = current?.consecutive ?? 1;
  const visible = result.tests.filter((t) => !t.hidden);
  const hidden = result.tests.filter((t) => t.hidden);
  const passedTests = result.tests.filter((t) => t.status === 'passed').length;
  const title = result.passed ? 'PASS'
    : result.phase === 'compile' ? 'Chưa chạy: code có lỗi TypeScript'
    : result.phase === 'load' ? 'Không chạy được test'
    : 'FAIL';
  const sub = result.passed && needed > 1 && progress
    ? `Liên tiếp ${progress.consecutive}/${needed}${progress.consecutive < needed ? ' · chạy lại để chứng minh test ổn định' : ''}`
    : !result.passed && result.tests.length && passedTests === result.tests.length
      ? (result.rules.some((r) => !r.ok) ? 'Test đã đạt, nhưng luật trên code chưa đạt' : 'Test đã đạt, nhưng kiểm tra ẩn chưa đạt')
    : result.tests.length ? `${passedTests}/${result.tests.length} test đạt` : '';
  const parts = [`<div class="verdict ${result.passed ? 'pass' : 'fail'}">${icon(result.passed ? 'check' : 'x', 'v-icon')}<div><b>${title}</b>${sub ? `<span>${esc(sub)}</span>` : ''}</div><span class="v-time">${icon('clock')}${(result.durationMs / 1000).toFixed(1)} s</span></div>`];

  if (result.rules.length) {
    parts.push(`<section class="r-section"><h4>Luật trên code <span class="r-count">${result.rules.filter((r) => r.ok).length}/${result.rules.length}</span></h4>${result.rules.map((r) => `<div class="item ${r.ok ? 'ok' : 'ko'}">${icon(r.ok ? 'check' : 'x')}<span>${inlineMd(r.vi)}</span></div>`).join('')}</section>`);
  }
  if (result.warnings.length) {
    parts.push(`<section class="r-section"><h4>Cảnh báo</h4>${result.warnings.map((w) => `<div class="item wn">${icon('alert')}<span>${lineLink(w.line)} ${esc(w.vi)}</span></div>`).join('')}</section>`);
  }
  if (result.compile.length) {
    parts.push(`<section class="r-section"><h4>TypeScript</h4>${result.compile.map((c) => explainHtml(c.explanation, `${c.code}: ${c.message}`, c.line)).join('')}</section>`);
  }
  if (result.loadErrors.length) {
    parts.push(`<section class="r-section"><h4>Không nạp được file test</h4>${result.loadErrors.map((l) => explainHtml(l.explanation, l.message, l.line)).join('')}</section>`);
  }
  if (visible.length) parts.push(`<section class="r-section"><h4>Test <span class="r-count">${visible.filter((t) => t.status === 'passed').length}/${visible.length}</span></h4>${visible.map((t) => testHtml(t, result)).join('')}</section>`);
  if (hidden.length || result.checks.length) {
    const hiddenOk = hidden.filter((t) => t.status === 'passed').length;
    parts.push(`<section class="r-section"><h4>Kiểm tra ẩn</h4>
      ${hidden.length ? `<div class="item ${hiddenOk === hidden.length ? 'ok' : 'ko'}">${icon(hiddenOk === hidden.length ? 'check' : 'x')}<span>Bộ test ẩn: ${hiddenOk}/${hidden.length} đạt</span></div>
        ${hidden.filter((t) => t.status !== 'passed').map((t) => `<div class="explain"><div class="explain-head"><span class="label">${esc(t.title)}</span></div><pre class="plain">${esc((t.error?.message ?? '').split('\n').slice(0, 6).join('\n'))}</pre></div>`).join('')}` : ''}
      ${result.checks.map((c) => `<div class="item ${c.ok ? 'ok' : 'ko'}">${icon(c.ok ? 'check' : 'x')}<span>${inlineMd(c.vi)} ${c.ok || !c.detail ? '' : `<span class="muted">(${esc(c.detail)})</span>`}</span></div>`).join('')}</section>`);
  }
  if (result.log) parts.push(`<details class="r-section log"><summary>Log đầy đủ của lần chạy</summary><pre><code>${esc(result.log)}</code></pre></details>`);
  document.getElementById('result').innerHTML = parts.join('');
  reveal();
}

function testHtml(t, result) {
  const state = t.status === 'passed' ? 'ok' : t.status === 'skipped' ? 'skip' : 'ko';
  const shots = t.attachments.filter((a) => a.contentType === 'image/png' && (a.url || (a.file && !STATIC)));
  const trace = t.attachments.find((a) => a.name === 'trace');
  const url = (a) => a.url ?? `/api/artifact/${result.exerciseId}/${result.runId}/${a.file.split('/').map(encodeURIComponent).join('/')}`;
  return `<div class="test test-${state}"><div class="test-head">${icon(state === 'ok' ? 'check' : state === 'skip' ? 'chevron-right' : 'x')}<b>${esc(t.title)}</b><span class="muted">${t.durationMs} ms</span></div>
    ${stepsHtml(t.steps)}
    ${t.error ? explainHtml(t.error.explanation, t.error.message, t.error.line) : ''}
    ${t.error?.snippet ? `<pre class="plain"><code>${esc(t.error.snippet)}</code></pre>` : ''}
    ${t.stdout ? `<details><summary>console.log của test</summary><pre class="plain"><code>${esc(t.stdout)}</code></pre></details>` : ''}
    ${shots.map((a) => `<figure class="shot"><img src="${url(a)}" alt="${esc(a.name)}" loading="lazy"><figcaption>${esc(a.name)}</figcaption></figure>`).join('')}
    ${trace ? `<p class="trace">${icon('download')}<a href="${url(trace)}">Tải trace</a><span class="muted">rồi mở bằng <code>npx playwright show-trace trace.zip</code> hoặc trace.playwright.dev</span></p>` : ''}
  </div>`;
}

function quizHtml(ex) {
  return `<section class="quiz panel"><header><span class="eyebrow">Câu hỏi hiểu bài</span><h3>${ex.quiz.length} câu, trả lời đúng hết để hoàn thành bài</h3></header>
    <form id="quiz">${ex.quiz.map((q, i) => `
    <fieldset class="q"><legend><span class="q-no">${i + 1}</span>${inlineMd(q.q)}</legend>
      ${q.options.map((o, j) => `<label class="opt"><input type="radio" name="q${i}" value="${j}"><span>${inlineMd(o)}</span></label>`).join('')}
      <div class="why" id="why${i}" aria-live="polite"></div></fieldset>`).join('')}
    <div class="quiz-foot"><button class="btn btn-primary" type="submit">Nộp câu trả lời</button><span id="quizres" aria-live="polite"></span></div></form></section>`;
}

function setupQuiz(ex) {
  document.getElementById('quiz').onsubmit = async (e) => {
    e.preventDefault();
    const answers = ex.quiz.map((_, i) => Number(new FormData(e.target).get(`q${i}`) ?? -1));
    const { feedback, allOk, progress } = await api(`/api/exercise/${ex.id}/quiz`, { answers });
    feedback.forEach((f, i) => {
      const el = document.getElementById(`why${i}`);
      el.className = `why ${f.ok ? 'ok' : 'ko'}`;
      el.innerHTML = `${icon(f.ok ? 'check' : 'x')}<span>${f.ok ? `<b>Đúng.</b> ${esc(f.why ?? '')}` : '<b>Chưa đúng.</b> Đọc lại đề bài và thử lựa chọn khác.'}</span>`;
    });
    document.getElementById('quizres').innerHTML = allOk ? `<span class="ok">${icon('check')}Đã trả lời đúng hết.</span>` : '<span class="ko">Còn câu chưa đúng, thử lại nhé.</span>';
    const before = current.progress;
    current.progress = progress;
    updateStatus(progress, ex);
    afterProgress(ex, before, progress, false);
  };
}

// ---------- Moving on to the next exercise ----------
const autoNextOn = () => localStorage.getItem('lac.autoNext') !== '0';

async function setupExerciseNav(ex) {
  const order = await exerciseOrder();
  const i = order.findIndex((e) => e.id === ex.id);
  const prev = order[i - 1];
  const next = order[i + 1];
  const prevEl = document.getElementById('prevEx');
  const nextEl = document.getElementById('nextEx');
  if (prev && prevEl) { prevEl.href = `#/ex/${prev.id}`; prevEl.title = `${prev.id} · ${prev.title}`; prevEl.hidden = false; }
  if (next && nextEl) { nextEl.href = `#/ex/${next.id}`; nextEl.title = `${next.id} · ${next.title}`; nextEl.hidden = false; }
  const box = document.getElementById('autoNext');
  if (box) {
    box.checked = autoNextOn();
    box.onchange = () => localStorage.setItem('lac.autoNext', box.checked ? '1' : '0');
  }
}

let nextTimer = null;
function cancelNext() {
  clearInterval(nextTimer);
  nextTimer = null;
  document.querySelector('.next-banner')?.remove();
}
window.addEventListener('hashchange', cancelNext);

/** After a run or a quiz: when the exercise has just become done, offer (or start) the move on. */
async function afterProgress(ex, before, progress, runPassed) {
  if (!progress) return;
  catalogCache = null;
  if (progress.done && !before?.done) return celebrate(ex);
  // Passed the run but the quiz is still open: say so, rather than leaving the learner waiting.
  if (runPassed && !progress.done && ex.quiz?.length && !progress.quizPassed && progress.consecutive >= (ex.consecutive ?? 1)) {
    showBanner('Test đã pass. Trả lời phần <b>Câu hỏi hiểu bài</b> bên dưới để hoàn thành bài này.', null);
  }
}

async function celebrate(ex) {
  const order = await exerciseOrder();
  const i = order.findIndex((e) => e.id === ex.id);
  const next = order[i + 1];
  if (!next) return showBanner('<b>Chúc mừng!</b> Bạn đã đến bài cuối cùng của lộ trình.', null);
  const newModule = next.module !== ex.module;
  const label = `${newModule ? `module <b>${esc(next.module)} · ${esc(next.moduleTitle)}</b>, ` : ''}bài <b>${esc(next.id)} · ${esc(next.title)}</b>`;
  if (!autoNextOn()) return showBanner(`Hoàn thành ${esc(ex.id)}. Tiếp theo: ${label}.`, next.id);
  let left = 5;
  const text = () => `Hoàn thành ${esc(ex.id)}. Chuyển sang ${label} sau <b>${left}</b> giây…`;
  showBanner(text(), next.id, true);
  nextTimer = setInterval(() => {
    left -= 1;
    const msg = document.querySelector('.next-banner .msg');
    if (msg) msg.innerHTML = text();
    if (left <= 0) { cancelNext(); location.hash = `#/ex/${next.id}`; }
  }, 1000);
}

function showBanner(html, nextId, counting = false) {
  cancelNext();
  const el = document.createElement('div');
  el.className = `next-banner ${counting ? 'counting' : ''}`;
  el.setAttribute('role', 'status');
  el.innerHTML = `<span class="nb-icon">${icon('check')}</span><span class="msg">${html}</span>
    ${counting ? '<button class="btn btn-sm btn-ghost-dark" type="button" data-stay>Ở lại</button>' : ''}
    ${nextId ? `<a class="btn btn-sm btn-primary" href="#/ex/${nextId}">Bài tiếp theo${icon('arrow-right')}</a>` : ''}
    <button class="btn-icon close-banner" type="button" aria-label="Đóng">${icon('x')}</button>
    ${counting ? '<span class="nb-timer"></span>' : ''}`;
  el.querySelector('[data-stay]')?.addEventListener('click', () => {
    clearInterval(nextTimer); nextTimer = null;
    el.classList.remove('counting');
    el.querySelector('[data-stay]').remove();
    el.querySelector('.msg').innerHTML = html.replace(/ sau <b>\d+<\/b> giây…/, '.');
  });
  el.querySelector('.close-banner').addEventListener('click', cancelNext);
  document.body.append(el);
}

// ---------- Router ----------
function errorHtml(message) {
  return `<section class="container narrow state-page"><div class="state-icon">${icon('alert')}</div><h1>Không tải được trang này</h1>
    <p class="muted">${esc(message)}</p><div class="row"><button class="btn btn-primary" type="button" id="retry">${icon('refresh')}Thử lại</button><a class="btn btn-outline" href="#/">Về lộ trình</a></div></section>`;
}

let lastHash = null;
async function routeTo() {
  const hash = location.hash || '#/';
  const samePage = lastHash === hash;
  lastHash = hash;
  // Slow loads get a visible state; fast ones never flash it.
  const slow = setTimeout(() => { view.innerHTML = '<div class="page-loading" aria-live="polite"><span class="loader"></span>Đang tải…</div>'; }, 180);
  try {
    if (STATIC && /^#\/(login|register)$/.test(hash)) { location.hash = '#/'; return; }
    if (hash === '#/login') { me = null; await header(); return renderAuth('login'); }
    if (hash === '#/register') { me = null; await header(); return renderAuth('register'); }
    me = me ?? (await api('/api/me'));
    await header();
    if (hash === '#/about') return await renderLanding();
    if (hash === '#/start') return await renderStart();
    if (hash === '#/setup') { setPage('setup', setupPageHtml() + footerHtml()); return; }
    if (hash === '#/syntax') return await renderSyntaxIndex();
    const syntaxCard = /^#\/syntax\/([\w-]+)$/.exec(hash);
    if (syntaxCard) return await renderSyntaxCard(syntaxCard[1]);
    // First visit, no start level yet: show what this is before asking anything.
    if (!me.startLevel) return await renderLanding();
    const ex = /^#\/ex\/([A-C]\d-\d{2})$/.exec(hash);
    if (ex) return await renderExercise(ex[1]);
    return await renderCatalog();
  } catch (error) {
    if (!location.hash.startsWith('#/login')) {
      setPage('error', errorHtml(error.message));
      document.getElementById('retry').onclick = () => { catalogCache = null; routeTo(); };
    }
  } finally {
    clearTimeout(slow);
    if (!samePage) window.scrollTo(0, 0);
  }
}

window.addEventListener('hashchange', routeTo);
routeTo();
