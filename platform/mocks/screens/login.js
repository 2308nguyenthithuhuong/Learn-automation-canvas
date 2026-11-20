import { BASE, emit, h, navigate, scenario } from '../app.js';
import { api, session } from '../client.js';

/** Accounts the mock identity provider knows. */
const ACCOUNTS = { learner: 'practice@123', planner: 'practice@123' };

/**
 * A two-step sign-in, like many corporate identity providers:
 *   1. username only (`#usernameInput` → `#submitUsernameButton`);
 *   2. password, with "Cancel" and "Login" buttons that carry NO `type` attribute.
 * Scenarios: `login=enterOnly` renders no buttons on step 2 (submit with Enter);
 * `login=sso` hands over to a "Quick Access Login" page whose username field is disabled.
 */
export function renderLogin() {
  document.title = 'Mini Ops — Sign in';
  usernameStep();
}

function card(...children) {
  document.querySelector('app-root').replaceChildren(h('div.login-card', {}, ...children));
}

function usernameStep(error) {
  const input = h('input#usernameInput', { name: 'username', autocomplete: 'username' });
  const next = () => {
    const user = input.value.trim();
    if (!(user in ACCOUNTS)) return usernameStep('Username was not recognized');
    if (scenario.login === 'sso') return ssoStep(user);
    passwordStep(user);
  };
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') next(); });
  card(
    h('h1', {}, 'Sign in to Mini Ops'),
    h('label', { for: 'usernameInput' }, 'Username'),
    input,
    h('div.actions', {}, h('button.btn.btn-primary#submitUsernameButton', { type: 'button', onClick: next }, 'Next')),
    error ? h('div.login-error', { role: 'alert' }, error) : null,
  );
  input.focus();
}

function passwordStep(user, error) {
  const password = h('input#passwordInput', { type: 'password', name: 'password', autocomplete: 'current-password' });
  let via = 'button';
  const form = h('form', {},
    h('h1', {}, 'Enter your password'),
    h('p', {}, `Signing in as ${user}`),
    h('label', { for: 'passwordInput' }, 'Password'),
    password,
    // No `type` on either button, on purpose: a `[type="submit"]` selector matches neither of them.
    scenario.login === 'enterOnly' ? null : h('div.actions', {},
      h('button.btn', { onClick: (e) => { e.preventDefault(); usernameStep(); } }, 'Cancel'),
      h('button.btn.btn-primary', { onClick: () => { via = 'button'; } }, 'Login')),
    error ? h('div.login-error', { role: 'alert' }, error) : null,
  );
  password.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); via = 'enter'; finish(); }
  });
  form.addEventListener('submit', (e) => { e.preventDefault(); finish(); });
  function finish() {
    if (password.value !== ACCOUNTS[user]) return passwordStep(user, 'Wrong password');
    signedIn(user, via);
  }
  card(form);
  password.focus();
}

function ssoStep(user) {
  history.replaceState({}, '', `${BASE}/login/sso`);
  const password = h('input#ssoPassword', { type: 'password', name: 'pf.pass' });
  const form = h('form', {},
    h('h1', {}, 'Quick Access Login'),
    h('label', { for: 'ssoUsername' }, 'Username'),
    // Carried over from step 1 and rendered disabled: visible and filled, but not editable.
    h('input#ssoUsername', { name: 'pf.username', value: user, disabled: true }),
    h('label', { for: 'ssoPassword' }, 'Password'),
    password,
    h('div.actions', {}, h('input.btn.btn-primary', { type: 'submit', value: 'Sign On' })),
  );
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (password.value !== ACCOUNTS[user]) return;
    signedIn(user, 'sso');
  });
  card(form);
}

async function signedIn(user, via) {
  // A real bearer token from the backend, so screens that call the API accept this session.
  const { status, body } = await api('/api/auth/token', { method: 'POST', body: { username: user, password: ACCOUNTS[user] }, auth: false });
  if (status === 200) session.save(body);
  else { sessionStorage.setItem('mini-ops.user', user); sessionStorage.setItem('mini-ops.token', Math.random().toString(36).slice(2)); }
  emit('login', { user, via });
  navigate(scenario.afterLogin ?? '/home');
}
