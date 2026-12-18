// The static demo's stand-in for the practice server's API. Used only when `window.LAC_STATIC`
// is set (the Vercel build). Lessons and exercises come from pre-built JSON files; the learner's
// code, start level and quiz results stay in this browser's localStorage. Tests cannot run here:
// running Playwright needs the local server.

const store = {
  get: (key, fallback) => {
    try { return JSON.parse(localStorage.getItem(`lac.${key}`)) ?? fallback; } catch { return fallback; }
  },
  set: (key, value) => localStorage.setItem(`lac.${key}`, JSON.stringify(value)),
};

const cache = new Map();
async function load(file) {
  if (!cache.has(file)) {
    cache.set(file, fetch(`/data/${file}`).then((r) => {
      if (!r.ok) throw new Error(`Không tải được ${file} (HTTP ${r.status})`);
      return r.json();
    }));
  }
  return cache.get(file);
}

const progressAll = () => store.get('progress', {});
function setProgress(id, change) {
  const all = progressAll();
  const p = (all[id] ??= { attempts: 0, passes: 0, fails: 0, consecutive: 0, done: false });
  change(p);
  store.set('progress', all);
  return p;
}

export const STATIC_RUN_NOTICE = {
  title: 'Bản demo tĩnh không chạy được test',
  html: `Nút ▶ Chạy cần server luyện tập để mở Chromium và chạy Playwright thật. Trên bản demo bạn vẫn đọc được bài học, viết code (code được lưu trong trình duyệt này) và mở Mini Ops để thao tác tay.
    <p><b>Để chạy test, cài trên máy của bạn:</b></p>
    <div class="code-block"><div class="code-block__bar"><span>terminal</span><button class="copy" type="button" data-copy aria-label="Chép lệnh">Chép</button></div><pre><code>git clone https://github.com/2308nguyenthithuhuong/Learn-automation-canvas.git
cd Learn-automation-canvas/platform
npx pnpm@10 install
npx playwright install chromium
npx pnpm@10 start
# mở http://127.0.0.1:4400</code></pre></div>
    <p class="muted">Yêu cầu, chi tiết và cách xử lý lỗi: <a href="#/setup">hướng dẫn cài trên máy</a>.</p>`,
};

export async function staticApi(path, body) {
  const route = `${body === undefined ? 'GET' : 'POST'} ${path.split('?')[0]}`;

  if (route === 'GET /api/me') return { username: 'guest', displayName: 'Khách (demo)', startLevel: store.get('startLevel', null) };
  if (route === 'POST /api/start-level') { store.set('startLevel', body.level); return { ok: true }; }
  if (route === 'POST /api/logout') return { ok: true };

  if (route === 'GET /api/syntax') return load('syntax/index.json');
  const card = /^\/api\/syntax\/([\w-]+)$/.exec(path);
  if (card) return load(`syntax/${card[1]}.json`);

  if (route === 'GET /api/catalog') {
    const modules = await load('catalog.json');
    const progress = progressAll();
    const order = modules.map((m) => m.id);
    const start = store.get('startLevel', null);
    return modules.map((m) => ({
      ...m,
      skipped: !!start && order.indexOf(m.id) < order.indexOf(start),
      exercises: m.exercises.map((e) => ({ ...e, status: progress[e.id]?.done ? 'done' : progress[e.id] ? 'started' : 'new', consecutive: 0 })),
    }));
  }

  const match = /^\/api\/exercise\/([A-C]\d-\d{2})(?:\/(\w+))?$/.exec(path);
  if (match) {
    const [, id, action] = match;
    const ex = await load(`ex/${id}.json`);
    const codeKey = `code.${id}`;
    if (!action) {
      return {
        ...ex,
        quiz: (ex.quiz ?? []).map(({ q, options }) => ({ q, options })),
        code: store.get(codeKey, ex.code),
        progress: progressAll()[id] ?? null,
        solution: null,
        canUnlock: !!(progressAll()[id]?.done || (progressAll()[id]?.fails ?? 0) >= 5),
        history: [],
        workspacePath: null,
        reference: [],
        appUrl: '/app/',
      };
    }
    if (action === 'save') { store.set(codeKey, body.code); return { ok: true }; }
    if (action === 'reset') { store.set(codeKey, ex.code); return { code: ex.code }; }
    if (action === 'preview') {
      const query = new URLSearchParams(Object.entries(ex.scenario ?? {}).map(([k, v]) => [k, String(v)]));
      return { url: `/app/?${query}` };
    }
    if (action === 'quiz') {
      const feedback = (ex.quiz ?? []).map((q, i) => ({ ok: body.answers?.[i] === q.answer, why: q.why }));
      const allOk = feedback.every((f) => f.ok);
      // Only a quiz-only exercise can be completed in the demo: everything else needs a real run.
      const progress = setProgress(id, (p) => {
        if (allOk) p.quizPassed = true;
        if (allOk && (ex.kind === 'Q' || (p.passes > 0 && p.consecutive >= (ex.consecutive ?? 1)))) p.done = true;
      });
      return { feedback, allOk, progress };
    }
    if (action === 'data') return { ...ex, code: store.get(codeKey, ex.code) };
    if (action === 'record') {
      const progress = setProgress(id, (p) => {
        p.attempts += 1;
        if (body.passed) { p.passes += 1; p.consecutive += 1; } else { p.fails += 1; p.consecutive = 0; }
        if (p.consecutive >= (ex.consecutive ?? 1) && (!(ex.quiz ?? []).length || p.quizPassed)) p.done = true;
      });
      return progress;
    }
    if (action === 'run') throw Object.assign(new Error(STATIC_RUN_NOTICE.title), { staticRun: true });
    if (action === 'solution') {
      const p = progressAll()[id];
      const open = ex.file !== 'work.ts' || p?.done || (p?.fails ?? 0) >= 5;
      if (!open) throw new Error('🔒 Lời giải mở sau khi bạn pass bài, hoặc sau 5 lần chạy fail.');
      if (!ex.solution) throw new Error('Bài này không có lời giải tham khảo.');
      setProgress(id, (q) => { q.solutionUnlocked = true; });
      return { solution: ex.solution };
    }
  }
  throw new Error(`Bản demo không hỗ trợ: ${route}`);
}
