// Live feed backend: a REST summary for `page.request` practice and "latest wins" updates.
import { registerBackend } from '../backend.js';

const PLANTS = ['A301', 'A310', 'B200', 'C100'];

registerBackend((b) => {
  b.state.feed = { summaryCalls: 0, lastSummaryCall: null, updates: [] };

  /** GET /api/feed/summary (bearer): order counts per stage. The page itself never calls it. */
  b.route('GET', '/api/feed/summary', ({ headers, state }) => {
    const session = b.sessionOf(headers);
    state.feed.summaryCalls += 1;
    state.feed.lastSummaryCall = { authorized: !!session };
    if (!session) return { status: 401, body: { error: 'missing or expired bearer token' } };
    const byStage = {};
    for (const row of state.data.orders) byStage[row.stage] = (byStage[row.stage] ?? 0) + 1;
    return { status: 200, body: { feed: 'orders', total: state.data.orders.length, byStage, user: session.user } };
  });

  /**
   * POST /api/feed/loaded { stage }: the page reports a completed load. With `feedUpdateMs`, one
   * row of that stage gets a new plant (picked at random) and is pushed again on the feed.
   */
  b.route('POST', '/api/feed/loaded', ({ body, state }) => {
    const ms = Number(b.scenario.feedUpdateMs ?? 0);
    if (!ms) return { status: 204, body: null };
    b.later(ms, () => {
      const candidates = state.data.orders.filter((r) => r.stage === body?.stage);
      if (!candidates.length) return;
      const target = candidates[Math.floor(Math.random() * candidates.length)];
      const others = PLANTS.filter((p) => p !== target.plant);
      const updated = { ...target, plant: others[Math.floor(Math.random() * others.length)] };
      state.data.orders = state.data.orders.map((r) => (r.id === target.id ? updated : r));
      state.feed.updates.push({ documentId: updated.id, plant: updated.plant });
      b.publishRow('orders', updated);
    });
    return { status: 202, body: { scheduled: true } };
  });
});
