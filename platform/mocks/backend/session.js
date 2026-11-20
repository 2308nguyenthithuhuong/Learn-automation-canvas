// "Session app" backend: the auth-callback step of the session screen.
//
// The session screen sends whatever the login page left in sessionStorage (a real API token, or
// an older one-time code) and gets back a checked API token (the bearer `/api/profile` accepts),
// its expiry, and a "remembered sign-in" ticket it may keep in localStorage (scenario
// `rememberLogin`, default on). A ticket alone signs the user in silently, with a NEW token.
// Tokens and tickets both live `sessionTtlMs` (default 10 min). Counters live in `b.state.session`.
import { ACCOUNTS, registerBackend } from '../backend.js';

const randomId = () => Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 10);

registerBackend((b) => {
  const ttl = () => Number(b.scenario.sessionTtlMs ?? 10 * 60_000);
  const tickets = new Map(); // ticket -> { user, expires }
  b.state.session = { codeExchanges: 0, ticketExchanges: 0, tokenChecks: 0, rejected: 0 };

  const grant = (user) => {
    const expiresInMs = ttl();
    const ticket = `tkt_${randomId()}`;
    tickets.set(ticket, { user, expires: Date.now() + expiresInMs });
    const role = ACCOUNTS[user].roles[0];
    return { status: 200, body: { token: b.issueToken(user, role), user, role, expiresInMs, expiresAt: Date.now() + expiresInMs, ticket } };
  };
  const reject = (error) => { b.state.session.rejected += 1; return { status: 401, body: { error } }; };

  b.route('POST', '/api/session/callback', ({ body }) => {
    // 1. A remembered sign-in (localStorage) — a silent sign-in, no login form.
    if (body?.ticket) {
      const entry = tickets.get(body.ticket);
      if (!entry || entry.expires < Date.now()) return reject('remembered sign-in expired');
      b.state.session.ticketExchanges += 1;
      return grant(entry.user);
    }
    const code = String(body?.code ?? '');
    // 2. Already a real API token (e.g. restored into sessionStorage): still valid?
    if (code.startsWith('tok_')) {
      const session = b.sessionOf({ authorization: `Bearer ${code}` });
      if (!session) return reject('session expired');
      b.state.session.tokenChecks += 1;
      const left = Math.max(0, session.expires - Date.now());
      const ticket = `tkt_${randomId()}`;
      tickets.set(ticket, { user: session.user, expires: session.expires });
      return { status: 200, body: { token: code, user: session.user, role: session.role, expiresInMs: left, expiresAt: session.expires, ticket } };
    }
    // 3. The one-time code the login page left behind.
    if (!code || !(body?.user in ACCOUNTS)) return reject('no sign-in code');
    b.state.session.codeExchanges += 1;
    return grant(body.user);
  });
});
