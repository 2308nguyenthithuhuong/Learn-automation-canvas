import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { startAppServer, setScenario } from './app-server.ts';
import { catalog, referenceFor, type Exercise } from './catalog.ts';
import { cookies, json, readBody, send, serveFile } from './http-util.ts';
import { APP_URL, MOCKS, UI_PORT, WEB } from './paths.ts';
import { isBusy, runExercise } from './runner.ts';
import * as store from './store.ts';
import { cardsFor, syntax, syntaxIndex } from './syntax.ts';

const LEVELS: store.StartLevel[] = ['A1', 'A3', 'A5', 'B1', 'C1'];

function moduleOrder(): string[] {
  return catalog().modules.map((m) => m.id);
}

/** Modules before the learner's chosen start are shown as "skipped" — still open, never locked. */
function skipped(user: store.User, moduleId: string): boolean {
  if (!user.startLevel) return false;
  const order = moduleOrder();
  return order.indexOf(moduleId) < order.indexOf(user.startLevel);
}

function publicExercise(exercise: Exercise, user: store.User) {
  const progress = store.progressOf(user.username).exercises[exercise.id];
  const code = store.readWorkspace(user.username, exercise.id, exercise.file) ?? exercise.starter;
  return {
    id: exercise.id,
    module: exercise.module,
    kind: exercise.kind,
    title: exercise.title,
    summary: exercise.summary,
    commands: exercise.commands,
    file: exercise.file,
    lesson: exercise.lesson,
    code,
    visibleSpec: exercise.visibleSpec,
    rules: exercise.rules ?? {},
    checks: (exercise.checks ?? []).map((c) => c.vi),
    quiz: (exercise.quiz ?? []).map(({ q, options }) => ({ q, options })),
    consecutive: exercise.consecutive ?? 1,
    progress: progress ?? null,
    solution: progress?.solutionUnlocked ? exercise.solution : null,
    canUnlock: !!progress && (progress.done || progress.fails >= 5),
    history: store.runHistory(user.username, exercise.id),
    workspacePath: store.workspaceFile(user.username, exercise.id, exercise.file),
    reference: referenceFor(exercise.id),
    syntax: cardsFor(exercise.commands),
    appUrl: APP_URL,
  };
}

function summary(user: store.User) {
  const progress = store.progressOf(user.username).exercises;
  const { modules, exercises } = catalog();
  return modules.map((m) => ({
    id: m.id,
    category: m.category,
    title: m.title,
    goal: m.goal,
    skipped: skipped(user, m.id),
    exercises: m.exercises.map((id) => {
      const e = exercises.get(id)!;
      const p = progress[id];
      return { id, title: e.title, kind: e.kind, status: p?.done ? 'done' : p?.attempts ? 'started' : 'new', consecutive: p?.consecutive ?? 0, needed: e.consecutive ?? 1 };
    }),
  }));
}

/** Record a run (or a quiz answer) and decide whether the exercise now counts as done. */
function settle(user: store.User, exercise: Exercise, runPassed: boolean | undefined, runId?: string): store.ExerciseProgress {
  return store.updateProgress(user.username, exercise.id, (p) => {
    if (runPassed !== undefined) {
      p.attempts += 1;
      p.lastRunAt = new Date().toISOString();
      p.lastRunId = runId;
      if (runPassed) { p.passes += 1; p.consecutive += 1; } else { p.fails += 1; p.consecutive = 0; }
    }
    const quizOk = !exercise.quiz?.length || !!p.quizPassed;
    const runOk = exercise.kind === 'Q' ? true : p.consecutive >= (exercise.consecutive ?? 1);
    if (quizOk && runOk && (exercise.kind === 'Q' || p.passes > 0)) p.done = true;
  });
}

async function api(req: http.IncomingMessage, res: http.ServerResponse, url: URL): Promise<void> {
  const sid = cookies(req)['lac.sid'];
  const route = `${req.method} ${url.pathname}`;

  if (route === 'POST /api/register') {
    const { username, password, displayName } = (await readBody(req)) as Record<string, string>;
    try {
      store.register(username ?? '', password ?? '', displayName ?? '');
      const newSid = store.login(username, password);
      res.setHeader('Set-Cookie', `lac.sid=${newSid}; HttpOnly; SameSite=Strict; Path=/`);
      return json(res, 200, { ok: true });
    } catch (error) {
      return json(res, 400, { error: (error as Error).message });
    }
  }
  if (route === 'POST /api/login') {
    const { username, password } = (await readBody(req)) as Record<string, string>;
    try {
      const newSid = store.login(username ?? '', password ?? '');
      res.setHeader('Set-Cookie', `lac.sid=${newSid}; HttpOnly; SameSite=Strict; Path=/`);
      return json(res, 200, { ok: true });
    } catch (error) {
      return json(res, 401, { error: (error as Error).message });
    }
  }

  const user = store.userFor(sid);
  if (!user) return json(res, 401, { error: 'Chưa đăng nhập.' });

  if (route === 'POST /api/logout') {
    store.logout(sid);
    res.setHeader('Set-Cookie', 'lac.sid=; Max-Age=0; Path=/');
    return json(res, 200, { ok: true });
  }
  if (route === 'GET /api/me') return json(res, 200, { username: user.username, displayName: user.displayName, startLevel: user.startLevel ?? null });
  if (route === 'POST /api/start-level') {
    const { level } = (await readBody(req)) as { level: store.StartLevel };
    if (!LEVELS.includes(level)) return json(res, 400, { error: 'Mức không hợp lệ.' });
    store.setStartLevel(user.username, level);
    return json(res, 200, { ok: true });
  }
  if (route === 'GET /api/catalog') return json(res, 200, summary(user));
  if (route === 'GET /api/syntax') return json(res, 200, syntaxIndex());
  const card = /^\/api\/syntax\/([\w-]+)$/.exec(url.pathname);
  if (card && req.method === 'GET') {
    const found = syntax().cards.get(card[1]);
    return found ? json(res, 200, found) : json(res, 404, { error: 'Không có thẻ cú pháp này.' });
  }

  const match = /^\/api\/exercise\/([A-C]\d-\d{2})(?:\/(\w+))?$/.exec(url.pathname);
  if (match) {
    const exercise = catalog().exercises.get(match[1]);
    if (!exercise) return json(res, 404, { error: 'Không có bài này.' });
    const action = match[2];
    if (req.method === 'GET' && !action) return json(res, 200, publicExercise(exercise, user));
    if (req.method === 'POST' && action === 'save') {
      const { code } = (await readBody(req)) as { code: string };
      store.writeWorkspace(user.username, exercise.id, exercise.file, String(code ?? ''));
      return json(res, 200, { ok: true });
    }
    if (req.method === 'POST' && action === 'reset') {
      store.writeWorkspace(user.username, exercise.id, exercise.file, exercise.starter);
      return json(res, 200, { code: exercise.starter });
    }
    if (req.method === 'POST' && action === 'run') {
      const body = (await readBody(req)) as { code?: string; headed?: boolean };
      // The editor sends its text; without it, the file on disk runs (edited in VS Code).
      if (typeof body.code === 'string') store.writeWorkspace(user.username, exercise.id, exercise.file, body.code);
      const code = store.readWorkspace(user.username, exercise.id, exercise.file) ?? exercise.starter;
      const outputDir = store.newRunDir(user.username, exercise.id);
      const result = await runExercise(exercise, code, { outputDir, headed: !!body.headed });
      const progress = settle(user, exercise, result.passed, result.runId);
      return json(res, 200, { result: { ...result, outputDir: undefined }, progress, code });
    }
    if (req.method === 'POST' && action === 'quiz') {
      const { answers } = (await readBody(req)) as { answers: number[] };
      const quiz = exercise.quiz ?? [];
      const feedback = quiz.map((q, i) => ({ ok: answers?.[i] === q.answer, why: q.why }));
      const allOk = feedback.every((f) => f.ok);
      if (allOk) store.updateProgress(user.username, exercise.id, (p) => { p.quizPassed = true; });
      const progress = settle(user, exercise, undefined);
      return json(res, 200, { feedback, allOk, progress });
    }
    if (req.method === 'POST' && action === 'solution') {
      const progress = store.progressOf(user.username).exercises[exercise.id];
      if (!progress || !(progress.done || progress.fails >= 5)) return json(res, 403, { error: 'Lời giải mở sau khi bạn pass bài, hoặc sau 5 lần chạy fail.' });
      store.updateProgress(user.username, exercise.id, (p) => { p.solutionUnlocked = true; });
      return json(res, 200, { solution: exercise.solution });
    }
    if (req.method === 'POST' && action === 'preview') {
      // Never reset the app under a running test: the preview then just shows the app as it is.
      if (!isBusy()) await setScenario(exercise.scenario ?? {}, false);
      return json(res, 200, { url: `${APP_URL}/` });
    }
  }

  const artifact = /^\/api\/artifact\/([A-C]\d-\d{2})\/([\w-]+)\/(.+)$/.exec(url.pathname);
  if (artifact && req.method === 'GET') {
    const base = path.join(store.runsDir(user.username, artifact[1]), artifact[2]);
    if (serveFile(res, base, decodeURIComponent(artifact[3]))) return;
    return send(res, 404, 'not found');
  }
  if (route === 'GET /api/run') {
    const id = url.searchParams.get('exercise') ?? '';
    const runId = url.searchParams.get('run') ?? '';
    const file = path.join(store.runsDir(user.username, id), path.basename(runId), 'result.json');
    if (!fs.existsSync(file)) return json(res, 404, { error: 'not found' });
    return send(res, 200, fs.readFileSync(file), 'application/json; charset=utf-8');
  }
  return json(res, 404, { error: 'not found' });
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url ?? '/', `http://localhost:${UI_PORT}`);
    if (url.pathname.startsWith('/api/')) return await api(req, res, url);
    if (url.pathname.startsWith('/_mock/') && serveFile(res, MOCKS, url.pathname.slice('/_mock/'.length))) return;
    if (url.pathname !== '/' && serveFile(res, WEB, url.pathname.slice(1))) return;
    return serveFile(res, WEB, 'index.html') || send(res, 404, 'not found');
  } catch (error) {
    json(res, 500, { error: String(error) });
  }
});

await startAppServer();
server.listen(UI_PORT, '127.0.0.1', () => {
  const { exercises } = catalog();
  console.log(`[platform] learning UI   http://127.0.0.1:${UI_PORT}`);
  console.log(`[platform] app under test ${APP_URL}`);
  console.log(`[platform] ${exercises.size} exercises loaded`);
});
