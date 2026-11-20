import type { LoginForm, Sandbox } from '@utils/sandbox';

/**
 * Which login form shows up first. Throws 'no login form appeared within <timeoutMs> ms'
 * when neither appears in time.
 */
export async function detectLoginForm(api: Sandbox, timeoutMs: number): Promise<LoginForm> {
  // TODO: waiting for one form first hangs forever when the other one is shown.
  // TODO: race both forms (each labelled with .then) against a timeout that rejects.
  await api.waitForLoginForm('username-first');
  return 'username-first';
}
