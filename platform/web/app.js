import { esc, markdown } from './md.js';
import { runInBrowser, runSnippet } from './browser-runner.js';
import { setupNoteHtml, setupPageHtml } from './setup-guide.js';
import { STATIC_RUN_NOTICE, staticApi } from './static-api.js';

/** The Vercel build: lessons and Mini Ops only, no practice server behind it. */
const STATIC = !!window.LAC_STATIC;

const view = document.getElementById('view');
const KIND = { I: 'Luyện riêng', K: 'Kết hợp', T: 'Tổng hợp', D: 'Debug', Q: 'Câu hỏi' };
const CAT = { A: 'TypeScript / JavaScript', B: 'Playwright chuẩn', C: 'Framework & Canvas' };
const LEVELS = [
  { id: 'A1', title: 'Tôi chưa biết lập trình', text: 'Bắt đầu từ biến, kiểu dữ liệu, điều kiện.' },
  { id: 'A3', title: 'Tôi biết JavaScript cơ bản', text: 'Đã biết biến, hàm, mảng, vòng lặp. Bắt đầu từ xử lý dữ liệu nâng cao.' },
  { id: 'A5', title: 'Tôi biết JavaScript, chưa biết TypeScript', text: 'Đã quen async/await. Bắt đầu từ TypeScript.' },
  { id: 'B1', title: 'Tôi biết TypeScript, chưa biết Playwright', text: 'Bắt đầu từ project Playwright đầu tiên.' },
  { id: 'C1', title: 'Tôi biết Playwright, muốn học phần framework & Canvas', text: 'Bắt đầu từ nền móng framework.' },
];

async function api(path, body) {
  if (STATIC) return staticApi(path, body);
  const res = await fetch(path, body === undefined ? {} : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && !path.includes('/login')) { location.hash = '#/login'; throw new Error(data.error ?? 'Chưa đăng nhập'); }
  if (!res.ok) throw new Error(data.error ?? `HTTP ${res.status}`);
  return data;
}

let me = null;

async function header() {
  const who = document.getElementById('who');
  const nav = document.getElementById('nav');
  if (!me) { who.textContent = ''; nav.innerHTML = ''; return; }
  nav.innerHTML = `<a href="#/">Lộ trình</a><a href="#/start">Điểm bắt đầu</a><a href="#/syntax">📚 Sổ tay cú pháp</a><a href="#/setup">💻 Cài trên máy</a>`;
  if (STATIC) {
    who.innerHTML = `<span title="Bản demo chỉ đọc bài và xem Mini Ops. Muốn chạy test, cài trên máy.">🌐 Bản demo tĩnh · <a href="/app/" target="mini-ops" style="color:#c9dbf2">Mở Mini Ops</a></span>`;
    return;
  }
  who.innerHTML = `👤 ${esc(me.displayName)} <button class="btn" id="logout">Đăng xuất</button>`;
  document.getElementById('logout').onclick = async () => { await api('/api/logout', {}); me = null; location.hash = '#/login'; };
}

// ---------- Auth ----------
function renderAuth(mode = 'login') {
  view.innerHTML = `
    <div class="card auth">
      <h2>${mode === 'login' ? 'Đăng nhập' : 'Tạo tài khoản'}</h2>
      <form id="f">
        ${mode === 'register' ? '<label for="dn">Tên hiển thị</label><input type="text" id="dn" autocomplete="nickname">' : ''}
        <label for="un">Tên đăng nhập</label><input type="text" id="un" autocomplete="username">
        <label for="pw">Mật khẩu</label><input type="password" id="pw" autocomplete="${mode === 'login' ? 'current-password' : 'new-password'}">
        <p class="error" id="err"></p>
        <div class="row"><button class="btn btn-primary">${mode === 'login' ? 'Đăng nhập' : 'Tạo tài khoản'}</button>
        <a href="#/${mode === 'login' ? 'register' : 'login'}">${mode === 'login' ? 'Chưa có tài khoản? Tạo mới' : 'Đã có tài khoản? Đăng nhập'}</a></div>
      </form>
      <p class="muted" style="font-size:13px">Tài khoản và tiến độ chỉ lưu trên máy này (thư mục <code>platform/data/</code>).</p>
    </div>`;
  document.getElementById('f').onsubmit = async (e) => {
    e.preventDefault();
    try {
      const value = (id) => document.getElementById(id)?.value ?? '';
      const body = { username: value('un'), password: value('pw'), displayName: mode === 'register' ? value('dn') : undefined };
      await api(mode === 'login' ? '/api/login' : '/api/register', body);
      me = await api('/api/me');
      location.hash = me.startLevel ? '#/' : '#/start';
    } catch (error) {
      document.getElementById('err').textContent = error.message;
    }
  };
}

// ---------- Start level ----------
function renderStart() {
  view.innerHTML = `
    <div class="card" style="max-width:760px;margin:20px auto">
      <h2>Bạn muốn bắt đầu từ đâu?</h2>
      <p class="muted">Chọn theo những gì bạn đã biết. Các module trước điểm bắt đầu được đánh dấu "Bỏ qua" nhưng vẫn mở để xem và làm lại. Có thể đổi bất cứ lúc nào.</p>
      <div class="levels">${LEVELS.map((l) => `
        <button class="level" data-level="${l.id}"><strong>${esc(l.title)} ${me.startLevel === l.id ? '✓' : ''}</strong>
        <span class="muted">${esc(l.text)} → bắt đầu ở <b>${l.id}</b></span></button>`).join('')}</div>
    </div>`;
  for (const button of view.querySelectorAll('[data-level]')) {
    button.onclick = async () => { await api('/api/start-level', { level: button.dataset.level }); me = await api('/api/me'); location.hash = '#/'; };
  }
}

// ---------- Catalog ----------
async function renderCatalog() {
  const modules = await api('/api/catalog');
  const groups = ['A', 'B', 'C'].map((cat) => {
    const list = modules.filter((m) => m.category === cat);
    return `
      <h2 class="cat-title"><span class="chip chip-${cat}">${cat}</span> ${CAT[cat]}</h2>
      <div class="modules">${list.map(moduleCard).join('')}</div>`;
  });
  const all = modules.flatMap((m) => m.exercises);
  const done = all.filter((e) => e.status === 'done').length;
  view.innerHTML = `
    <div class="card"><div class="row" style="justify-content:space-between">
      <div><h2 style="margin:0">Lộ trình của bạn</h2><span class="muted">Điểm bắt đầu: <b>${me.startLevel ?? 'chưa chọn'}</b> · Đã xong ${done}/${all.length} bài đang có</span></div>
      <a class="btn" href="#/start">Đổi điểm bắt đầu</a></div>
      <div class="progressbar"><span style="width:${all.length ? (100 * done) / all.length : 0}%"></span></div>
    </div>
    ${groups.join('')}`;
}

function moduleCard(m) {
  const done = m.exercises.filter((e) => e.status === 'done').length;
  const body = m.exercises.length
    ? `<div class="progressbar"><span style="width:${(100 * done) / m.exercises.length}%"></span></div>
       <div class="ex-list">${m.exercises.map((e) => `<a class="ex ${e.status}" href="#/ex/${e.id}" title="${esc(e.title)} (${KIND[e.kind]})">${e.id}${e.needed > 1 && e.status !== 'done' && e.consecutive ? ` ${e.consecutive}/${e.needed}` : ''}</a>`).join('')}</div>`
    : '<span class="muted" style="font-size:13px">Sắp có. Thuộc bản đầy đủ của Phase 4.</span>';
  return `<div class="module ${m.skipped ? 'skipped' : ''}">
    <h3><span class="chip chip-${m.category}">${m.id}</span> ${esc(m.title)} ${m.skipped ? '<span class="badge">Bỏ qua</span>' : ''} ${m.exercises.length && done === m.exercises.length ? '<span class="badge" style="background:#e3f5ea;color:#1f8a4c">Hoàn thành</span>' : ''}</h3>
    <div class="goal">${esc(m.goal)}</div>${body}</div>`;
}

// ---------- Exercise ----------
let current = null;

async function renderExercise(id) {
  const ex = await api(`/api/exercise/${id}`);
  current = ex;
  const theory = ex.syntax ?? [];
  const tabs = [...(theory.length ? [['theory', '📘 Lý thuyết']] : []), ['lesson', 'Bài học'], ...(ex.visibleSpec ? [['visible', 'Test chấm (công khai)']] : []), ['checks', 'Luật & kiểm tra ẩn'], ['history', 'Lịch sử chạy'], ...(ex.reference.length ? [['ref', 'Trong repo thật']] : [])];
  const layout = localStorage.getItem('lac.layout') ?? 'side';
  const lessonHidden = localStorage.getItem('lac.lessonHidden') === '1';
  const hasApp = ex.file !== 'work.ts';
  view.innerHTML = `
    <div class="ex-head"><a href="#/">← Lộ trình</a><h1>${ex.id} · ${esc(ex.title)}</h1><span class="kind">${KIND[ex.kind]}</span>
      ${ex.consecutive > 1 ? `<span class="badge">cần pass ${ex.consecutive} lần liên tiếp</span>` : ''}
      <span id="status" class="badge"></span>
      <span class="ex-nav">
        <a class="btn" id="prevEx" hidden>← Bài trước</a>
        <a class="btn" id="nextEx" hidden>Bài sau →</a>
        <label class="auto-next" title="Học xong một bài thì tự mở bài tiếp theo"><input type="checkbox" id="autoNext"> Tự chuyển bài</label>
      </span></div>
    <div class="cmds">${ex.commands.map((c) => `<span class="cmd"><b class="chip-${c.cat}">${c.cat}</b>${esc(c.name)}</span>`).join('')}</div>
    ${ex.kind === 'Q' ? `
    <div class="split">
      <div class="card"><div class="tabs">${tabs.map(([k, t], i) => `<button class="tab ${i === 0 ? 'active' : ''}" data-tab="${k}">${t}</button>`).join('')}</div><div class="lesson" id="tabbody"></div></div>
      <div>${quizHtml(ex)}<div class="result" id="result"></div></div>
    </div>` : `
    <div class="tryit-bar">
      <button class="btn btn-run" id="run" title="Ctrl+Enter">▶ Chạy</button>
      ${STATIC ? '' : '<button class="btn" id="runHeaded" title="Mở trình duyệt thật, chạy chậm để quan sát">▶ Chạy & xem trình duyệt</button>'}
      <button class="btn" id="save" title="Ctrl+S">💾 Lưu</button>
      <button class="btn" id="resetCode">↺ File gốc</button>
      ${STATIC ? '' : `<button class="btn" id="reload" title="Đọc lại file sau khi sửa trong VS Code">⟳ Tải lại</button>
      <a class="btn" id="vscode" href="vscode://file/${encodeURI(ex.workspacePath.replace(/\\/g, '/'))}">VS Code</a>`}
      <button class="btn" id="solution" title="Lời giải tham khảo: mở sau khi bạn pass bài, hoặc sau 5 lần chạy fail">🔑 Lời giải</button>
      <span class="spacer"></span>
      <span class="hint-line" id="sizeInfo"></span>
      <button class="btn icon" id="toggleLesson" title="Ẩn / hiện bài học">📖</button>
      <button class="btn icon" id="toggleLayout" title="Kết quả bên cạnh / bên dưới">${layout === 'side' ? '⇅' : '⇆'}</button>
    </div>
    <div class="workspace layout-${layout} ${lessonHidden ? 'no-lesson' : ''}" id="workspace">
      <div class="pane pane-lesson card">
        <div class="tabs">${tabs.map(([k, t], i) => `<button class="tab ${i === 0 ? 'active' : ''}" data-tab="${k}">${t}</button>`).join('')}</div>
        <div class="lesson" id="tabbody"></div>
      </div>
      <div class="pane pane-editor">
        <div class="pane-title"><b>📄 ${ex.file}</b><span class="hint-line">Ctrl+Enter: Chạy · Ctrl+S: Lưu · Tab: thụt lề</span></div>
        <div class="editor"><div class="gutter" id="gutter"></div><textarea class="code" id="code" spellcheck="false"></textarea></div>
      </div>
      <div class="pane pane-result">
        <div class="pane-title">
          <div class="rtabs">
            <button class="rtab active" data-rtab="result">Kết quả</button>
            ${hasApp ? '<button class="rtab" data-rtab="app">Ứng dụng (Mini Ops)</button>' : ''}
          </div>
          ${hasApp ? '<button class="linkish" id="openApp" title="Mở trong tab mới">↗</button>' : ''}
        </div>
        <div class="rbody" id="rbody-result"><div class="result" id="result"><div class="empty-result">
          <p><b>Nhấn ▶ Chạy</b> để chạy code của bạn. Kết quả từng test, giải thích lỗi và log sẽ hiện ở đây.</p>
          ${STATIC ? (hasApp ? '<p class="muted">🌐 Bản demo: bài này dùng Playwright nên chỉ chạy được trên bản cài trên máy. Bạn vẫn mở được Mini Ops ở tab <b>Ứng dụng</b> để thao tác tay.</p>' + setupNoteHtml() : '<p class="muted">🌐 Bản demo: bài này chạy ngay trong trình duyệt (không kiểm tra kiểu như bản local).</p>') : ''}
        </div></div></div>
        ${hasApp ? '<div class="rbody" id="rbody-app" hidden><iframe id="appframe" title="Mini Ops" loading="lazy"></iframe></div>' : ''}
      </div>
    </div>
    ${ex.quiz.length ? quizHtml(ex) : ''}`}`;

  setupWorkspace(ex);
  setupExerciseNav(ex);
  const body = document.getElementById('tabbody');
  const showTab = (key) => {
    for (const t of view.querySelectorAll('.tab')) t.classList.toggle('active', t.dataset.tab === key);
    if (key === 'theory') body.innerHTML = theoryHtml(theory);
    if (key === 'lesson') body.innerHTML = markdown(ex.lesson);
    if (key === 'visible') body.innerHTML = `<p class="muted">Test dưới đây chạy trên code của bạn (bạn không sửa file này). Ngoài ra còn một bộ test ẩn với dữ liệu khác.</p><pre><code>${esc(ex.visibleSpec)}</code></pre>`;
    if (key === 'checks') body.innerHTML = checksHtml(ex);
    if (key === 'history') body.innerHTML = historyHtml(ex);
    if (key === 'ref') body.innerHTML = `<p class="muted">Chỉ hiện trên máy có tài liệu nội bộ (<code>internal/</code>). Không được publish.</p><ul>${ex.reference.map((r) => `<li><code>${esc(r)}</code></li>`).join('')}</ul>`;
  };
  for (const t of view.querySelectorAll('.tab')) t.onclick = () => showTab(t.dataset.tab);
  // A first visit starts with the theory, so someone who knows nothing yet can read before trying.
  const firstTab = theory.length && !ex.progress ? 'theory' : 'lesson';
  for (const t of view.querySelectorAll('.tab')) t.classList.toggle('active', t.dataset.tab === firstTab);
  showTab(firstTab);
  updateStatus(ex.progress, ex);

  if (ex.kind !== 'Q') setupEditor(ex);
  if (ex.quiz.length) setupQuiz(ex);
}

function updateStatus(progress, ex) {
  const el = document.getElementById('status');
  if (!el) return;
  if (!progress) { el.textContent = 'Chưa làm'; return; }
  el.textContent = progress.done ? '✅ Hoàn thành' : `Đã chạy ${progress.attempts} lần · ${ex.consecutive > 1 ? `liên tiếp ${progress.consecutive}/${ex.consecutive}` : `${progress.passes} pass`}`;
  el.style.background = progress.done ? '#e3f5ea' : '#fff6e0';
}

function checksHtml(ex) {
  const req = (ex.rules.require ?? []).map((r) => `<li>Bắt buộc: ${esc(r.vi)}</li>`).join('');
  const forbid = (ex.rules.forbid ?? []).map((r) => `<li>Cấm: ${esc(r.vi)}</li>`).join('');
  return `<h3>Luật trên code</h3><ul>${req}${forbid}</ul>${!req && !forbid ? '<p class="muted">Không có luật riêng.</p>' : ''}
    <h3>Kiểm tra ẩn</h3><p class="muted">Sau khi test của bạn chạy xong, hệ thống kiểm tra thêm những điều sau. Test pass mà kiểm tra ẩn chưa đạt thì bài vẫn chưa xong.</p>
    <ul>${ex.checks.map((c) => `<li>${esc(c)}</li>`).join('') || '<li class="muted">Không có.</li>'}</ul>`;
}

function historyHtml(ex) {
  if (!ex.history.length) return '<p class="muted">Chưa chạy lần nào.</p>';
  return `<ul>${ex.history.map((h) => `<li>${h.passed ? '✅' : '❌'} <button class="linkish" data-run="${h.runId}">${esc(h.at.replace('T', ' ').slice(0, 19))}</button> — ${esc(h.summary)}</li>`).join('')}</ul>
    <script></script>`;
}

// ---------- Syntax handbook ----------
const CAT_NAMES = { A: 'TypeScript / JavaScript', B: 'Playwright', C: 'Framework & Canvas' };

/** A short label for the table of contents: the part before " — ", unless that part is only a category word. */
function tocLabel(title) {
  const [head, ...rest] = title.split(' — ');
  const label = /^(Quy ước|Kỹ thuật)$/i.test(head.trim()) && rest.length ? rest.join(' — ') : head;
  return label.length > 48 ? `${label.slice(0, 46)}…` : label;
}

/** The theory tab: a short guide, then one card per command the exercise uses. */
function theoryHtml(cards) {
  return `<div class="theory">
    <p class="muted">Đọc các thẻ dưới đây trước khi làm bài. Mỗi thẻ giải thích một lệnh mà bài này dùng: nó là gì, viết thế nào, ví dụ chạy thử được, và lỗi hay gặp. Khối có nút <b>▶ Thử ngay</b> sửa được và chạy ngay trong trang.</p>
    <nav class="theory-toc">${cards.map((c) => `<a href="#card-${c.id}" data-jump="card-${c.id}"><span class="chip chip-${c.cat}">${c.cat}</span> ${esc(tocLabel(c.title))}</a>`).join('')}</nav>
    ${cards.map(cardHtml).join('')}
  </div>`;
}

function cardHtml(card) {
  return `<article class="syntax-card" id="card-${card.id}">
    <h2><span class="chip chip-${card.cat}">${card.cat}</span> ${esc(card.title)}</h2>
    ${card.summary ? `<p class="card-summary">${esc(card.summary)}</p>` : ''}
    ${markdown(card.md).replace(/<(\/?)h2>/g, '<$1h3>')}
    ${card.related?.length ? `<p class="card-related">Liên quan: ${card.related.map((r) => `<a href="#/syntax/${r}">${esc(r)}</a>`).join(' · ')}</p>` : ''}
  </article>`;
}

async function renderSyntaxIndex() {
  const cards = await api('/api/syntax');
  view.innerHTML = `<div class="card" style="max-width:1100px;margin:0 auto">
    <h1>📚 Sổ tay cú pháp</h1>
    <p class="muted">Mọi lệnh và khái niệm dùng trong các bài, giải thích cho người mới. Gõ để tìm, ví dụ <code>typeof</code>, <code>map</code>, <code>getByRole</code>, <code>toPass</code>.</p>
    <input type="text" id="syntaxSearch" placeholder="Tìm lệnh…" style="max-width:420px">
    ${['A', 'B', 'C'].map((cat) => `<h2 class="cat-title"><span class="chip chip-${cat}">${cat}</span> ${CAT_NAMES[cat]}</h2>
      <div class="syntax-list">${cards.filter((c) => c.cat === cat).map((c) => `<a class="syntax-item" href="#/syntax/${c.id}" data-text="${esc((c.title + ' ' + c.summary + ' ' + c.id).toLowerCase())}"><b>${esc(c.title)}</b><span class="muted">${esc(c.summary)}</span></a>`).join('') || '<span class="muted">Chưa có thẻ.</span>'}</div>`).join('')}
  </div>`;
  const search = document.getElementById('syntaxSearch');
  search.oninput = () => {
    const q = search.value.trim().toLowerCase();
    for (const item of view.querySelectorAll('.syntax-item')) item.hidden = !!q && !item.dataset.text.includes(q);
  };
  search.focus();
}

async function renderSyntaxCard(id) {
  const card = await api(`/api/syntax/${id}`);
  view.innerHTML = `<div class="card" style="max-width:980px;margin:0 auto"><p><a href="#/syntax">← Sổ tay cú pháp</a></p>${cardHtml(card)}</div>`;
}

// "▶ Thử ngay" and its reset button, wherever a runnable snippet is shown.
document.addEventListener('click', async (e) => {
  const run = e.target.closest?.('.try-run');
  const reset = e.target.closest?.('.try-reset');
  const jump = e.target.closest?.('[data-jump]');
  if (jump) { e.preventDefault(); document.getElementById(jump.dataset.jump)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
  if (!run && !reset) return;
  const box = (run ?? reset).closest('.try-snippet');
  const area = box.querySelector('.try-code');
  const outEl = box.querySelector('.try-out');
  if (reset) { area.value = reset.dataset.original.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'); outEl.hidden = true; return; }
  run.disabled = true;
  outEl.hidden = false;
  outEl.className = 'try-out';
  outEl.textContent = '⏳ Đang chạy… (lần đầu cần tải TypeScript, vài giây)';
  const { lines, error } = await runSnippet(area.value);
  outEl.textContent = [...lines, ...(error ? [`✘ ${error}`] : []), ...(!lines.length && !error ? ['(không có gì được in ra — thêm console.log(...) để xem giá trị)'] : [])].join('\n');
  if (error) outEl.classList.add('try-error');
  run.disabled = false;
});
document.addEventListener('keydown', (e) => {
  if (e.target.classList?.contains('try-code') && e.key === 'Tab') { e.preventDefault(); e.target.setRangeText('  ', e.target.selectionStart, e.target.selectionEnd, 'end'); }
  if (e.target.classList?.contains('try-code') && e.key === 'Enter' && e.ctrlKey) { e.preventDefault(); e.target.closest('.try-snippet').querySelector('.try-run').click(); }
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
    layoutBtn.textContent = next === 'side' ? '⇅' : '⇆';
    localStorage.setItem('lac.layout', next);
    showSize();
  };
  document.getElementById('toggleLesson').onclick = () => {
    ws.classList.toggle('no-lesson');
    localStorage.setItem('lac.lessonHidden', ws.classList.contains('no-lesson') ? '1' : '0');
    showSize();
  };
  const pane = ws.querySelector('.pane-result');
  const showSize = () => { const r = pane.getBoundingClientRect(); document.getElementById('sizeInfo').textContent = `Khung kết quả: ${Math.round(r.width)} × ${Math.round(r.height)}`; };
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
  document.getElementById('openApp')?.addEventListener('click', async () => {
    const { url } = await api(`/api/exercise/${ex.id}/preview`, {});
    window.open(url, 'mini-ops');
  });
  window.__reloadApp = loadApp;
}

/** Switch the right-hand pane between the run result and the live app. */
function showResultTab(name) {
  for (const b of document.querySelectorAll('.rtab')) b.classList.toggle('active', b.dataset.rtab === name);
  for (const body of document.querySelectorAll('.rbody')) body.hidden = body.id !== `rbody-${name}`;
}

function setupEditor(ex) {
  const code = document.getElementById('code');
  const gutter = document.getElementById('gutter');
  code.value = ex.code;
  let marks = {};
  const paint = () => {
    const n = code.value.split('\n').length;
    gutter.innerHTML = Array.from({ length: n }, (_, i) => {
      const m = marks[i + 1];
      return m ? `<span class="${m}">${m === 'bad' ? '●' : '▲'}${i + 1}</span>` : String(i + 1);
    }).join('\n');
    gutter.scrollTop = code.scrollTop;
  };
  window.__mark = (next) => { marks = next; paint(); };
  code.addEventListener('input', paint);
  code.addEventListener('scroll', () => { gutter.scrollTop = code.scrollTop; });
  code.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const { selectionStart: s, selectionEnd: t } = code;
      code.setRangeText('  ', s, t, 'end');
      paint();
    }
    if (e.key === 'Enter' && e.ctrlKey) { e.preventDefault(); doRun(false); }
    if (e.key === 's' && e.ctrlKey) { e.preventDefault(); save(); }
  });
  paint();

  const save = async () => { await api(`/api/exercise/${ex.id}/save`, { code: code.value }); flash('Đã lưu.'); };
  document.getElementById('save').onclick = save;
  document.getElementById('run').onclick = () => doRun(false);
  document.getElementById('runHeaded')?.addEventListener('click', () => doRun(true));
  if (!STATIC) document.getElementById('reload').onclick = async () => { const fresh = await api(`/api/exercise/${ex.id}`); code.value = fresh.code; paint(); flash('Đã tải lại nội dung file.'); };
  document.getElementById('resetCode').onclick = async () => {
    if (!confirm('Thay code hiện tại bằng file gốc của bài? Code của bạn sẽ mất.')) return;
    const { code: starter } = await api(`/api/exercise/${ex.id}/reset`, {});
    code.value = starter; paint();
  };
  if (document.getElementById('preview')) document.getElementById('preview').onclick = async () => {
    const { url } = await api(`/api/exercise/${ex.id}/preview`, {});
    window.open(url, 'mini-ops');
  };
  if (!STATIC) document.getElementById('vscode').onclick = () => save();
  document.getElementById('solution').onclick = async () => {
    // On the demo a Playwright exercise cannot be run (so never passed): its solution is open, with a nudge.
    const demoOnly = STATIC && ex.file !== 'work.ts';
    const unlocked = demoOnly || ex.canUnlock || (current.progress && (current.progress.done || current.progress.fails >= 5));
    if (!unlocked) {
      const fails = current.progress?.fails ?? 0;
      return flash(`🔒 Lời giải mở sau khi bạn pass bài, hoặc sau 5 lần chạy fail (bạn đã fail ${fails}/5 lần).`);
    }
    const question = demoOnly
      ? 'Bài Playwright này không chạy được trên bản demo. Xem lời giải tham khảo? Hãy thử tự viết trước, rồi so sánh.'
      : 'Xem lời giải tham khảo? Hãy thử tự làm trước, vì bạn học được nhiều nhất khi tự sửa lỗi.';
    if (!confirm(question)) return;
    try {
      const { solution } = await api(`/api/exercise/${ex.id}/solution`, {});
      showResultTab('result');
      document.getElementById('result').innerHTML = `<div class="section"><h4>🔑 Lời giải tham khảo</h4>
        <p class="muted">Đây là một cách làm đúng, không phải cách duy nhất. Hãy so sánh với code của bạn và tìm chỗ khác nhau.</p>
        <pre><code>${esc(solution)}</code></pre>
        <button class="btn" id="useSolution">📋 Chép vào editor</button></div>`;
      document.getElementById('useSolution').onclick = () => {
        if (!confirm('Thay code trong editor bằng lời giải? Code hiện tại của bạn sẽ mất.')) return;
        code.value = solution; paint();
      };
      reveal();
    } catch (error) {
      flash(error.message);
    }
  };

  async function doRun(headed) {
    showResultTab('result');
    if (STATIC && ex.file !== 'work.ts') {
      // Playwright exercises need the local platform; show the app beside the notice.
      await save();
      document.getElementById('result').innerHTML = `<div class="section"><h4>ℹ️ ${esc(STATIC_RUN_NOTICE.title)}</h4>${STATIC_RUN_NOTICE.html}</div>`;
      reveal();
      return;
    }
    const runBtn = document.getElementById('run');
    const headedBtn = document.getElementById('runHeaded') ?? { disabled: false };
    runBtn.disabled = headedBtn.disabled = true;
    runBtn.innerHTML = '<span class="spinner"></span> Đang chạy…';
    document.getElementById('result').innerHTML = '<div class="section">⏳ Đang kiểm tra code, biên dịch TypeScript và chạy Playwright…</div>';
    reveal();
    try {
      const { result, progress } = STATIC
        ? await runStaticA(ex, code.value)
        : await api(`/api/exercise/${ex.id}/run`, { code: code.value, headed });
      const before = current.progress;
      current.progress = progress;
      afterProgress(ex, before, progress, result.passed);
      ex.canUnlock = progress.done || progress.fails >= 5;
      updateStatus(progress, ex);
      showResult(result, progress);
    } catch (error) {
      document.getElementById('result').innerHTML = `<div class="section ko">Lỗi hệ thống: ${esc(error.message)}</div>`;
    } finally {
      runBtn.disabled = headedBtn.disabled = false;
      runBtn.textContent = '▶ Chạy';
    }
  }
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
  code.scrollTop = Math.max(0, (line - 5) * 20);
}

/** Bring the result area into view: the learner should never have to hunt for the outcome. */
function reveal() {
  document.getElementById('result')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function flash(text) {
  const el = document.getElementById('result');
  // A tick only for plain confirmations; messages that bring their own icon (🔒, ⚠…) keep it.
  const mark = /^[\p{L}\p{N}]/u.test(text) ? '✔ ' : '';
  el.insertAdjacentHTML('afterbegin', `<div class="section flash">${mark}${esc(text)}</div>`);
  reveal();
  setTimeout(() => el.querySelector('.flash')?.remove(), 2500);
}

const lineLink = (line) => (line ? ` <button class="linkish" data-line="${line}">dòng ${line}</button>` : '');

function explainHtml(x, original, line) {
  return `<div class="explain"><div><span class="label">${esc(x.label)}</span>${lineLink(line)}</div>
    <div>${esc(x.vi)}</div><div class="hint">💡 ${esc(x.hint)}</div>
    ${original ? `<details><summary>Thông báo gốc (tiếng Anh)</summary><pre><code>${esc(original)}</code></pre></details>` : ''}</div>`;
}

function stepsHtml(steps) {
  if (!steps?.length) return '';
  return `<ul class="steps">${steps.map((s) => `<li class="${s.status === 'failed' ? 'ko' : 'ok'}">${s.status === 'failed' ? '✘' : '✔'} ${esc(s.title)} <span class="muted">(${s.durationMs} ms)</span>${s.error ? ` — ${esc(s.error)}` : ''}${stepsHtml(s.steps)}</li>`).join('')}</ul>`;
}

function showResult(result, progress) {
  const marks = {};
  for (const c of result.compile) marks[c.line] = 'bad';
  for (const w of result.warnings) marks[w.line] ??= 'warn';
  for (const t of result.tests) if (t.error?.line && !t.hidden) marks[t.error.line] = 'bad';
  window.__mark?.(marks);

  const needed = current?.consecutive ?? 1;
  const verdict = result.passed
    ? `✔ PASS${needed > 1 && progress ? ` — liên tiếp ${progress.consecutive}/${needed}${progress.consecutive < needed ? ' (chạy lại để chứng minh test ổn định)' : ''}` : ''}`
    : result.phase === 'compile' ? '✘ Chưa chạy: code có lỗi TypeScript'
    : result.phase === 'load' ? '✘ Không chạy được test'
    : '✘ FAIL';
  const parts = [`<div class="verdict ${result.passed ? 'pass' : 'fail'}">${verdict} <span class="muted" style="font-size:13px;font-weight:400">· ${(result.durationMs / 1000).toFixed(1)} s</span></div>`];

  if (result.rules.length) {
    parts.push(`<div class="section"><h4>Luật trên code</h4>${result.rules.map((r) => `<div class="item ${r.ok ? 'ok' : 'ko'}">${r.ok ? '✔' : '✘'} ${esc(r.vi)}</div>`).join('')}</div>`);
  }
  if (result.warnings.length) {
    parts.push(`<div class="section"><h4>Cảnh báo</h4>${result.warnings.map((w) => `<div class="item wn">▲${lineLink(w.line)}: ${esc(w.vi)}</div>`).join('')}</div>`);
  }
  if (result.compile.length) {
    parts.push(`<div class="section"><h4>TypeScript</h4>${result.compile.map((c) => explainHtml(c.explanation, `${c.code}: ${c.message}`, c.line)).join('')}</div>`);
  }
  if (result.loadErrors.length) {
    parts.push(`<div class="section"><h4>Không nạp được file test</h4>${result.loadErrors.map((l) => explainHtml(l.explanation, l.message, l.line)).join('')}</div>`);
  }
  const visible = result.tests.filter((t) => !t.hidden);
  const hidden = result.tests.filter((t) => t.hidden);
  if (visible.length) parts.push(`<div class="section"><h4>Test</h4>${visible.map((t) => testHtml(t, result)).join('')}</div>`);
  if (hidden.length || result.checks.length) {
    const hiddenOk = hidden.filter((t) => t.status === 'passed').length;
    parts.push(`<div class="section"><h4>Kiểm tra ẩn</h4>
      ${hidden.length ? `<div class="item ${hiddenOk === hidden.length ? 'ok' : 'ko'}">${hiddenOk === hidden.length ? '✔' : '✘'} Bộ test ẩn: ${hiddenOk}/${hidden.length} đạt</div>
        ${hidden.filter((t) => t.status !== 'passed').map((t) => `<div class="explain"><b>${esc(t.title)}</b><div>${esc((t.error?.message ?? '').split('\n').slice(0, 6).join('\n'))}</div></div>`).join('')}` : ''}
      ${result.checks.map((c) => `<div class="item ${c.ok ? 'ok' : 'ko'}">${c.ok ? '✔' : '✘'} ${esc(c.vi)} ${c.ok || !c.detail ? '' : `<span class="muted">(${esc(c.detail)})</span>`}</div>`).join('')}</div>`);
  }
  if (result.log) parts.push(`<details class="section"><summary>Log đầy đủ của lần chạy</summary><pre><code>${esc(result.log)}</code></pre></details>`);
  document.getElementById('result').innerHTML = parts.join('');
  reveal();
}

function testHtml(t, result) {
  const icon = t.status === 'passed' ? '<span class="ok">✔</span>' : t.status === 'skipped' ? '⏭' : '<span class="ko">✘</span>';
  const shots = t.attachments.filter((a) => a.contentType === 'image/png');
  const trace = t.attachments.find((a) => a.name === 'trace');
  const url = (a) => `/api/artifact/${result.exerciseId}/${result.runId}/${a.file.split('/').map(encodeURIComponent).join('/')}`;
  return `<div class="item"><b>${icon} ${esc(t.title)}</b> <span class="muted">(${t.durationMs} ms)</span>
    ${stepsHtml(t.steps)}
    ${t.error ? explainHtml(t.error.explanation, t.error.message, t.error.line) : ''}
    ${t.error?.snippet ? `<pre><code>${esc(t.error.snippet)}</code></pre>` : ''}
    ${t.stdout ? `<details><summary>console.log của test</summary><pre><code>${esc(t.stdout)}</code></pre></details>` : ''}
    ${shots.map((a) => `<div><span class="muted">${esc(a.name)}</span><img class="shot" src="${url(a)}" alt="${esc(a.name)}"></div>`).join('')}
    ${trace ? `<div><a href="${url(trace)}">⬇ Tải trace</a> <span class="muted">rồi mở bằng <code>npx playwright show-trace trace.zip</code> hoặc trang trace.playwright.dev</span></div>` : ''}
  </div>`;
}

function quizHtml(ex) {
  return `<div class="card quiz"><h3>Câu hỏi hiểu bài</h3><form id="quiz">${ex.quiz.map((q, i) => `
    <div class="q"><b>${i + 1}. ${esc(q.q)}</b>${q.options.map((o, j) => `<label><input type="radio" name="q${i}" value="${j}"> ${esc(o)}</label>`).join('')}<div class="muted" id="why${i}"></div></div>`).join('')}
    <button class="btn btn-primary">Nộp câu trả lời</button> <span id="quizres"></span></form></div>`;
}

function setupQuiz(ex) {
  document.getElementById('quiz').onsubmit = async (e) => {
    e.preventDefault();
    const answers = ex.quiz.map((_, i) => Number(new FormData(e.target).get(`q${i}`) ?? -1));
    const { feedback, allOk, progress } = await api(`/api/exercise/${ex.id}/quiz`, { answers });
    feedback.forEach((f, i) => { document.getElementById(`why${i}`).innerHTML = `${f.ok ? '<span class="ok">✔ Đúng.</span>' : '<span class="ko">✘ Chưa đúng.</span>'} ${f.ok ? esc(f.why) : ''}`; });
    document.getElementById('quizres').innerHTML = allOk ? '<span class="ok">Đã trả lời đúng hết.</span>' : '<span class="ko">Còn câu chưa đúng, thử lại nhé.</span>';
    const before = current.progress;
    current.progress = progress;
    updateStatus(progress, ex);
    afterProgress(ex, before, progress, false);
  };
}

// ---------- Moving on to the next exercise ----------
let orderCache = null;
/** Every exercise id in learning order (modules in roadmap order), with its module. */
async function exerciseOrder() {
  orderCache ??= (await api('/api/catalog')).flatMap((m) => m.exercises.map((e) => ({ id: e.id, module: m.id, title: e.title, moduleTitle: m.title })));
  return orderCache;
}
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
  if (progress.done && !before?.done) return celebrate(ex);
  // Passed the run but the quiz is still open: say so, rather than leaving the learner waiting.
  if (runPassed && !progress.done && ex.quiz?.length && !progress.quizPassed && progress.consecutive >= (ex.consecutive ?? 1)) {
    showBanner('✔ Test đã pass. Trả lời phần <b>Câu hỏi hiểu bài</b> bên dưới để hoàn thành bài này.', null);
  }
}

async function celebrate(ex) {
  const order = await exerciseOrder();
  const i = order.findIndex((e) => e.id === ex.id);
  const next = order[i + 1];
  if (!next) return showBanner('🎉 <b>Chúc mừng!</b> Bạn đã đến bài cuối cùng của lộ trình.', null);
  const newModule = next.module !== ex.module;
  const label = `${newModule ? `module <b>${esc(next.module)} · ${esc(next.moduleTitle)}</b>, ` : ''}bài <b>${esc(next.id)} · ${esc(next.title)}</b>`;
  if (!autoNextOn()) return showBanner(`🎉 Hoàn thành ${esc(ex.id)}! Tiếp theo: ${label}.`, next.id);
  let left = 5;
  const text = () => `🎉 Hoàn thành ${esc(ex.id)}! Chuyển sang ${label} sau <b>${left}</b> giây…`;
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
  el.className = 'next-banner';
  el.setAttribute('role', 'status');
  el.innerHTML = `<span class="msg">${html}</span>
    ${nextId ? `<a class="btn btn-primary" href="#/ex/${nextId}">Bài tiếp theo →</a>` : ''}
    ${counting ? '<button class="btn" data-stay>Ở lại</button>' : ''}
    <button class="btn close-banner" aria-label="Đóng">✕</button>`;
  el.querySelector('[data-stay]')?.addEventListener('click', () => { clearInterval(nextTimer); nextTimer = null; el.querySelector('[data-stay]').remove(); el.querySelector('.msg').innerHTML = html.replace(/ sau <b>\d+<\/b> giây…/, '.'); });
  el.querySelector('.close-banner').addEventListener('click', cancelNext);
  document.body.append(el);
}

// ---------- Router ----------
async function routeTo() {
  const hash = location.hash || '#/';
  try {
    if (STATIC && /^#\/(login|register)$/.test(hash)) { location.hash = '#/'; return; }
    if (hash === '#/login') { me = null; await header(); return renderAuth('login'); }
    if (hash === '#/register') { me = null; await header(); return renderAuth('register'); }
    me = me ?? (await api('/api/me'));
    await header();
    if (!me.startLevel && hash !== '#/start') { location.hash = '#/start'; return; }
    if (hash === '#/start') return renderStart();
    if (hash === '#/setup') { view.innerHTML = setupPageHtml(); return; }
    if (hash === '#/syntax') return renderSyntaxIndex();
    const syntaxCard = /^#\/syntax\/([\w-]+)$/.exec(hash);
    if (syntaxCard) return renderSyntaxCard(syntaxCard[1]);
    const ex = /^#\/ex\/([A-C]\d-\d{2})$/.exec(hash);
    if (ex) return renderExercise(ex[1]);
    return renderCatalog();
  } catch (error) {
    if (!location.hash.startsWith('#/login')) view.innerHTML = `<p class="error">${esc(error.message)}</p>`;
  }
}

window.addEventListener('hashchange', routeTo);
routeTo();
