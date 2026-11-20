import type { LoginForm, Sandbox } from '@utils/sandbox';

/**
 * Which login form shows up first. Throws 'no login form appeared within <timeoutMs> ms'
 * when neither appears in time.
 */
export async function detectLoginForm(api: Sandbox, timeoutMs: number): Promise<LoginForm> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(`no login form appeared within ${timeoutMs} ms`)), timeoutMs);
  });
  try {
    return await Promise.race([
      api.waitForLoginForm('username-first').then(() => 'username-first' as const),
      api.waitForLoginForm('classic').then(() => 'classic' as const),
      timeout,
    ]);
  } finally {
    clearTimeout(timer);
  }
}
