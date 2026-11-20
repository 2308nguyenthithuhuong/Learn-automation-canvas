import { emit, h, scenario, shell } from '../app.js';
import { api, openFeed, session } from '../client.js';

const STAGES = ['Pending Confirmation', 'Order Confirmed', 'In Production', 'In Transit', 'Delivered'];
const COLUMNS = ['order', 'stage', 'plant'];

const STYLE = `
.feed-layout { display: grid; grid-template-columns: 320px 1fr; gap: 24px; align-items: start; }
.feed-info { border-collapse: collapse; font-size: 13px; width: 100%; }
.feed-info th, .feed-info td { text-align: left; padding: 4px 8px; border-bottom: 1px solid #eef1f4; }
.feed-info th { width: 90px; color: #5b6b7c; font-weight: 600; }
.feed-table { border-collapse: collapse; font-size: 13px; min-width: 420px; }
.feed-table th, .feed-table td { text-align: left; padding: 4px 10px; border-bottom: 1px solid #eef1f4; }
.feed-table thead th { background: #f7f9fb; }
.feed-table tr.is-updated td { background: #fff7d6; }
.feed-toolbar { display: flex; gap: 12px; align-items: center; margin-bottom: 12px; }
.feed-session, .feed-http { font-size: 13px; color: #5b6b7c; }
`;

/**
 * Live feed: rows streamed over the WebSocket feed (`openFeed`), plus an HTTP snapshot of
 * `/api/orders` fetched with the bearer token after a silent sign-in.
 *
 * The socket is opened synchronously while the screen renders — before `page.goto` returns — so a
 * spec that starts listening to websockets after the navigation never sees it.
 *
 * Scenario knobs: feedStage ('In Transit'), brokenCalls (0: extra calls to /api/broken),
 * widgetCrash (an uncaught error once the first load completes), feedUpdateMs (backend/feed.js:
 * one already-delivered row is pushed again with a new plant this long after a load completes).
 */
export function renderFeed() {
  document.title = 'Mini Ops — Live feed';
  const main = shell('/feed');
  main.append(h('style', {}, STYLE));

  let stage = STAGES.includes(scenario.feedStage) ? scenario.feedStage : 'In Transit';
  let close = () => {};
  let generation = 0;

  const cell = (text) => h('td', {}, text);
  const info = {
    feed: cell('orders'),
    filter: cell(''),
    select: cell(COLUMNS.join(',')),
    status: cell('Connecting…'),
    rows: cell('0'),
  };
  const infoTable = h('table.feed-info', { 'aria-label': 'Feed info' },
    h('tbody', {},
      h('tr', {}, h('th', {}, 'Feed'), info.feed),
      h('tr', {}, h('th', {}, 'Filter'), info.filter),
      h('tr', {}, h('th', {}, 'Select'), info.select),
      h('tr', {}, h('th', {}, 'Status'), info.status),
      h('tr', {}, h('th', {}, 'Rows'), info.rows)));

  const body = h('tbody');
  const table = h('table.feed-table', { 'aria-label': 'Orders' },
    h('thead', {}, h('tr', {}, h('th', {}, 'Order'), h('th', {}, 'Stage'), h('th', {}, 'Plant'))),
    body);

  const picker = h('select#feed-stage', {
    'aria-label': 'Stage',
    onChange: (e) => {
      stage = e.target.value;
      emit('feedStageChanged', { stage });
      subscribe();
    },
  }, ...STAGES.map((s) => h('option', { value: s, selected: s === stage }, s)));

  const sessionLine = h('p.feed-session', {}, 'Signing in…');
  const httpLine = h('p.feed-http', {}, 'HTTP snapshot: loading…');

  main.append(
    h('h1', {}, 'Live feed'),
    h('div.feed-toolbar', {}, h('label', { for: 'feed-stage' }, 'Stage'), picker),
    h('div.feed-layout', {},
      h('div', {}, infoTable, sessionLine, httpLine),
      h('div', {}, table)),
  );

  function subscribe() {
    close();
    generation += 1;
    const mine = generation;
    const rows = new Map(); // documentId -> <tr>
    let completed = false;
    body.replaceChildren();
    const filter = `stage eq '${stage}'`;
    info.filter.textContent = filter;
    info.status.textContent = 'Connecting…';
    info.rows.textContent = '0';
    const query = `orders?$filter=${filter}&$select=${COLUMNS.join(',')}`;

    close = openFeed(query, (message) => {
      if (mine !== generation) return;
      if (message.type === 1 && message.target === 'Rows') {
        const id = message.item.documentId;
        const attributes = message.item.document?.Attributes ?? {};
        let tr = rows.get(id);
        const isUpdate = !!tr;
        if (!tr) {
          tr = h('tr.feed-row', { 'data-document-id': id }, ...COLUMNS.map(() => h('td')));
          rows.set(id, tr);
          body.append(tr);
        }
        COLUMNS.forEach((key, i) => {
          if (attributes[key]) tr.children[i].textContent = String(attributes[key].Value);
        });
        if (isUpdate) tr.classList.add('is-updated');
        info.rows.textContent = String(rows.size);
        if (!completed) info.status.textContent = 'Streaming';
      } else if (message.type === 3 && message.target === 'Completed') {
        completed = true;
        info.status.textContent = 'Complete';
        emit('feedCompleted', { stage, count: rows.size });
        api('/api/feed/loaded', { method: 'POST', body: { stage } }).catch(() => {});
        if (scenario.widgetCrash) setTimeout(() => { throw new Error('legend widget failed to render'); }, 0);
      }
    });
  }

  // Open the feed first, while the screen renders; sign in alongside it.
  subscribe();
  signIn();

  async function signIn() {
    const res = await api('/api/auth/token', { method: 'POST', body: { username: 'learner', password: 'practice@123' }, auth: false });
    if (res.status !== 200) {
      sessionLine.textContent = 'Sign-in failed';
      return;
    }
    session.save(res.body);
    const user = document.querySelector('.shell-header__user');
    if (user) user.textContent = res.body.user;
    sessionLine.textContent = `Signed in as ${res.body.user}`;

    const orders = await api('/api/orders');
    httpLine.textContent = orders.status === 200
      ? `HTTP snapshot: ${orders.body.value.length} orders`
      : `HTTP snapshot failed (${orders.status})`;

    for (let i = 0; i < Number(scenario.brokenCalls ?? 0); i++) await api('/api/broken');
  }
}
