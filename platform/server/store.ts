import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DATA } from './paths.ts';

/**
 * Local, file-based storage: accounts, progress, workspaces, run history. Everything lives under
 * `data/`, which is gitignored — learner data never leaves the machine.
 * Passwords are stored as scrypt hashes with a per-user salt, never in plain text.
 */

export type StartLevel = 'A1' | 'A3' | 'A5' | 'B1' | 'C1';
export type User = { username: string; displayName: string; salt: string; hash: string; createdAt: string; startLevel?: StartLevel };

export type ExerciseProgress = {
  attempts: number;
  passes: number;
  fails: number;
  consecutive: number;
  done: boolean;
  quizPassed?: boolean;
  solutionUnlocked?: boolean;
  lastRunAt?: string;
  lastRunId?: string;
};
export type Progress = { exercises: Record<string, ExerciseProgress> };

const USERS = path.join(DATA, 'users.json');
const sessions = new Map<string, { username: string; expires: number }>();
const SESSION_MS = 12 * 60 * 60 * 1000;

function readJson<T>(file: string, fallback: T): T {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf-8')) as T;
  } catch {
    return fallback;
  }
}
function writeJson(file: string, value: unknown): void {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(value, null, 2));
}

const hashOf = (password: string, salt: string): string => crypto.scryptSync(password, salt, 32).toString('hex');
const validName = (name: string): boolean => /^[a-z0-9._-]{3,32}$/.test(name);

export function register(username: string, password: string, displayName: string): User {
  const name = username.trim().toLowerCase();
  if (!validName(name)) throw new Error('Tên đăng nhập 3–32 ký tự: chữ thường, số, dấu chấm, gạch ngang, gạch dưới.');
  if (password.length < 6) throw new Error('Mật khẩu cần ít nhất 6 ký tự.');
  const users = readJson<Record<string, User>>(USERS, {});
  if (users[name]) throw new Error('Tên đăng nhập đã tồn tại.');
  const salt = crypto.randomBytes(16).toString('hex');
  const user: User = { username: name, displayName: displayName.trim() || name, salt, hash: hashOf(password, salt), createdAt: new Date().toISOString() };
  users[name] = user;
  writeJson(USERS, users);
  return user;
}

export function login(username: string, password: string): string {
  const user = readJson<Record<string, User>>(USERS, {})[username.trim().toLowerCase()];
  if (!user || !crypto.timingSafeEqual(Buffer.from(user.hash, 'hex'), Buffer.from(hashOf(password, user.salt), 'hex'))) {
    throw new Error('Sai tên đăng nhập hoặc mật khẩu.');
  }
  const sid = crypto.randomBytes(24).toString('hex');
  sessions.set(sid, { username: user.username, expires: Date.now() + SESSION_MS });
  return sid;
}

export function logout(sid: string): void {
  sessions.delete(sid);
}

export function userFor(sid: string | undefined): User | undefined {
  const session = sid ? sessions.get(sid) : undefined;
  if (!session || session.expires < Date.now()) return undefined;
  return readJson<Record<string, User>>(USERS, {})[session.username];
}

export function setStartLevel(username: string, level: StartLevel): void {
  const users = readJson<Record<string, User>>(USERS, {});
  if (!users[username]) throw new Error('unknown user');
  users[username].startLevel = level;
  writeJson(USERS, users);
}

const progressFile = (username: string): string => path.join(DATA, 'progress', `${username}.json`);

export function progressOf(username: string): Progress {
  return readJson<Progress>(progressFile(username), { exercises: {} });
}

export function updateProgress(username: string, id: string, change: (p: ExerciseProgress) => void): ExerciseProgress {
  const progress = progressOf(username);
  const entry = (progress.exercises[id] ??= { attempts: 0, passes: 0, fails: 0, consecutive: 0, done: false });
  change(entry);
  writeJson(progressFile(username), progress);
  return entry;
}

export function workspaceFile(username: string, id: string, file: string): string {
  return path.join(DATA, 'workspaces', username, id, file);
}

export function readWorkspace(username: string, id: string, file: string): string | undefined {
  const target = workspaceFile(username, id, file);
  return fs.existsSync(target) ? fs.readFileSync(target, 'utf-8') : undefined;
}

export function writeWorkspace(username: string, id: string, file: string, code: string): void {
  const target = workspaceFile(username, id, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, code);
}

export function runsDir(username: string, id: string): string {
  return path.join(DATA, 'runs', username, id);
}

/** A fresh output folder for one run; keeps the newest 10 runs per exercise. */
export function newRunDir(username: string, id: string): string {
  const base = runsDir(username, id);
  fs.mkdirSync(base, { recursive: true });
  const existing = fs.readdirSync(base).sort();
  for (const old of existing.slice(0, Math.max(0, existing.length - 9))) fs.rmSync(path.join(base, old), { recursive: true, force: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  return path.join(base, stamp);
}

export function runHistory(username: string, id: string): { runId: string; passed: boolean; at: string; summary: string }[] {
  const base = runsDir(username, id);
  if (!fs.existsSync(base)) return [];
  return fs.readdirSync(base).sort().reverse().map((runId) => {
    const result = readJson<{ passed?: boolean; phase?: string; tests?: { status: string }[] }>(path.join(base, runId, 'result.json'), {});
    const failed = (result.tests ?? []).filter((t) => t.status !== 'passed').length;
    return {
      runId,
      passed: !!result.passed,
      at: runId,
      summary: result.phase === 'compile' ? 'lỗi TypeScript' : result.phase === 'load' ? 'không chạy được' : result.passed ? 'pass' : `${failed} test fail / kiểm tra chưa đạt`,
    };
  });
}
