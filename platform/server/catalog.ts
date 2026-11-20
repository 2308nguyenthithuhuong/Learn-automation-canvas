import fs from 'node:fs';
import path from 'node:path';
import { EXERCISES, INTERNAL_MAPPING } from './paths.ts';

export type Category = 'A' | 'B' | 'C';
export type Kind = 'I' | 'K' | 'T' | 'D' | 'Q';

export type Rule = { pattern: string; flags?: string; vi: string };

export type Check =
  | { type: 'event'; name: string; match?: Record<string, unknown>; min?: number; max?: number; vi: string }
  | { type: 'lastEvent'; name: string; match: Record<string, unknown>; vi: string }
  | { type: 'testsRan'; count: number; titles?: string[]; vi: string }
  | { type: 'attachment'; pattern: string; vi: string }
  | { type: 'stdout'; pattern: string; vi: string }
  | { type: 'state'; path: string; match: unknown; vi: string }
  /** A file the learner's code wrote into the run's output folder (e.g. a reporter's results.json). */
  | { type: 'outputFile'; file: string; pattern?: string; json?: unknown; vi: string };

export type QuizQuestion = { q: string; options: string[]; answer: number; why: string };

export type ExerciseMeta = {
  id: string;
  module: string;
  kind: Kind;
  title: string;
  summary: string;
  commands: { name: string; cat: Category }[];
  /** The one file the learner edits: `work.ts` (category A) or `exercise.spec.ts`. */
  file: 'work.ts' | 'exercise.spec.ts' | 'reporter.ts';
  scenario?: Record<string, unknown>;
  use?: Record<string, unknown>;
  timeoutMs?: number;
  grep?: string;
  rules?: { require?: Rule[]; forbid?: Rule[] };
  checks?: Check[];
  quiz?: QuizQuestion[];
  /** Consecutive passes needed to count as done (2 for a module's final exercise). */
  consecutive?: number;
  /** Reporter exercises: the platform's visible spec may fail on purpose; grade on checks only. */
  ignoreTestOutcome?: boolean;
};

export type Exercise = ExerciseMeta & {
  dir: string;
  lesson: string;
  starter: string;
  solution: string;
  visibleSpec?: string;
  hiddenSpec?: string;
};

export type ModuleInfo = { id: string; category: Category; title: string; goal: string; exercises: string[] };

const read = (file: string): string | undefined => (fs.existsSync(file) ? fs.readFileSync(file, 'utf-8') : undefined);

let cache: { modules: ModuleInfo[]; exercises: Map<string, Exercise> } | undefined;

/** Load every module and exercise from disk. Cached; `reload()` re-reads (used after edits). */
export function catalog(): { modules: ModuleInfo[]; exercises: Map<string, Exercise> } {
  if (cache) return cache;
  const modules = JSON.parse(read(path.join(EXERCISES, 'modules.json')) ?? '[]') as Omit<ModuleInfo, 'exercises'>[];
  const exercises = new Map<string, Exercise>();
  const byModule = new Map<string, string[]>();
  for (const moduleId of fs.readdirSync(EXERCISES)) {
    const moduleDir = path.join(EXERCISES, moduleId);
    if (!fs.statSync(moduleDir).isDirectory()) continue;
    for (const id of fs.readdirSync(moduleDir).sort()) {
      const dir = path.join(moduleDir, id);
      const metaText = read(path.join(dir, 'meta.json'));
      if (!metaText) continue;
      const meta = JSON.parse(metaText) as ExerciseMeta;
      exercises.set(meta.id, {
        ...meta,
        dir,
        lesson: read(path.join(dir, 'lesson.md')) ?? '',
        starter: read(path.join(dir, 'starter.ts')) ?? '',
        solution: read(path.join(dir, 'solution.ts')) ?? '',
        visibleSpec: read(path.join(dir, 'visible.spec.ts')),
        hiddenSpec: read(path.join(dir, 'hidden.spec.ts')),
      });
      byModule.set(meta.module, [...(byModule.get(meta.module) ?? []), meta.id]);
    }
  }
  cache = {
    modules: modules.map((m) => ({ ...m, exercises: (byModule.get(m.id) ?? []).sort() })),
    exercises,
  };
  return cache;
}

export function reload(): void {
  cache = undefined;
}

/**
 * Optional, machine-local mapping from an exercise to the place in the real reference suite it
 * mirrors. Lives under `internal/` (never published); the UI shows it only when the file exists.
 */
export function referenceFor(id: string): string[] {
  const text = read(INTERNAL_MAPPING);
  if (!text) return [];
  try {
    const mapping = JSON.parse(text) as Record<string, string[]>;
    return mapping[id] ?? mapping[id.split('-')[0]] ?? [];
  } catch {
    return [];
  }
}
