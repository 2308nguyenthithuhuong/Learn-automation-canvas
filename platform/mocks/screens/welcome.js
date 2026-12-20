import { BASE, appPath, h, navigate, scenario, shell, sleep } from '../app.js';

let booted = false;

/**
 * Home screen. On first load the app "boots": the title says "Loading…" and the URL is still `/`
 * for `bootMs`, then the URL becomes `/home` and the title changes — what web-first assertions wait for.
 */
export async function renderWelcome() {
  if (!booted) {
    document.querySelector('app-root').replaceChildren(h('div.empty-state', {}, 'Loading…'));
    await sleep(Number(scenario.bootMs ?? 800));
    booted = true;
    if (appPath() === '/') history.replaceState({}, '', `${BASE}/home`);
  }
  document.title = 'Mini Ops — Home';
  const user = sessionStorage.getItem('mini-ops.user');
  const main = shell('/home');
  main.append(
    h('h1', {}, user ? `Welcome, ${user}` : 'Welcome to Mini Ops'),
    h('p', {}, 'Mini Ops is a small order-management application for practising test automation.'),
    h('a', { href: `${BASE}/ops/dashboard`, onClick: (e) => { e.preventDefault(); navigate('/ops/dashboard'); } }, 'Open the dashboard'),
    h('p.welcome-hint', {}, 'Practice account: learner / practice@123'),
  );
}
