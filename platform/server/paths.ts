import path from 'node:path';

/** Every folder the server touches, resolved once. */
export const ROOT = path.resolve(import.meta.dirname, '..');
export const MOCKS = path.join(ROOT, 'mocks');
export const WEB = path.join(ROOT, 'web');
export const EXERCISES = path.join(ROOT, 'exercises');
export const KIT = path.join(ROOT, 'practice-kit');
/** One folder per runner process (`RUN_SLOT`), so a validation can run beside the live server. */
export const RUN_SLOT = (process.env.RUN_SLOT ?? 'current').replace(/[^\w-]/g, '');
export const RUN_DIR = path.join(KIT, 'runs', RUN_SLOT);
export const DATA = path.join(ROOT, 'data');
export const INTERNAL_MAPPING = path.resolve(ROOT, '..', 'internal', 'reference-mapping.json');

export const UI_PORT = Number(process.env.UI_PORT ?? 4400);
export const APP_PORT = Number(process.env.APP_PORT ?? 4401);
// 127.0.0.1 rather than `localhost`: on Windows `localhost` may resolve to ::1 first.
export const APP_URL = `http://127.0.0.1:${APP_PORT}`;
