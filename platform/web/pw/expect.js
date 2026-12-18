// `expect` for the in-browser runner: the generic matchers, and Playwright's web-first assertions
// that retry against the live page until they pass or time out. Messages follow the shape of
// Playwright's own, so learners practise reading the real thing.
import { accessibleName, isDisabled, isVisible, norm, roleOf } from './dom.js';
import { Locator, Page, TimeoutError, Unsupported, sleep } from './page.js';

export class AssertionError extends Error { constructor(m) { super(m); this.name = 'Error'; } }

// ---------- formatting ----------
export const show = (v) => {
  if (v instanceof RegExp) return String(v);
  if (typeof v === 'string') return JSON.stringify(v);
  if (typeof v === 'function') return `[Function ${v.name || 'anonymous'}]`;
  if (v === undefined) return 'undefined';
  if (typeof v === 'bigint') return `${v}n`;
  if (v instanceof Error) return `[${v.name}: ${v.message}]`;
  if (v instanceof Asymmetric) return v.toString();
  try { return JSON.stringify(v, (k, x) => (x instanceof Asymmetric ? x.toString() : x === undefined ? '__undefined__' : x))?.replace(/"__undefined__"/g, 'undefined') ?? String(v); } catch { return String(v); }
};

// ---------- asymmetric matchers ----------
class Asymmetric { constructor(name, test, sample) { Object.assign(this, { name, test, sample }); } toString() { return `${this.name}(${this.sample === undefined ? '' : show(this.sample)})`; } }

// ---------- equality ----------
function equal(a, b, strict) {
  if (b instanceof Asymmetric) return b.test(a);
  if (a instanceof Asymmetric) return a.test(b);
  if (Object.is(a, b)) return true;
  if (typeof a !== 'object' || typeof b !== 'object' || !a || !b) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  if (a instanceof Date && b instanceof Date) return a.getTime() === b.getTime();
  if (a instanceof RegExp && b instanceof RegExp) return String(a) === String(b);
  if (a instanceof Map && b instanceof Map) return a.size === b.size && [...a].every(([k, v]) => b.has(k) && equal(v, b.get(k), strict));
  if (a instanceof Set && b instanceof Set) return a.size === b.size && [...a].every((v) => b.has(v));
  if (strict && Object.getPrototypeOf(a) !== Object.getPrototypeOf(b)) return false;
  const ka = Object.keys(a).filter((k) => strict || a[k] !== undefined), kb = Object.keys(b).filter((k) => strict || b[k] !== undefined);
  return ka.length === kb.length && ka.every((k) => Object.prototype.hasOwnProperty.call(b, k) && equal(a[k], b[k], strict));
}
const partial = (a, b) => {
  if (b instanceof Asymmetric) return b.test(a);
  if (Array.isArray(b)) return Array.isArray(a) && a.length === b.length && b.every((x, i) => partial(a[i], x));
  if (typeof b !== 'object' || !b) return equal(a, b);
  return !!a && typeof a === 'object' && Object.keys(b).every((k) => partial(a[k], b[k]));
};

function fail(negate, name, args, expected, received, message, extra = '') {
  const head = `expect(received).${negate ? 'not.' : ''}${name}(${args})`;
  const body = `${head}\n\nExpected: ${negate ? 'not ' : ''}${expected}\nReceived: ${received}${extra}`;
  throw new AssertionError(message ? `${message}\n\n${body}` : body);
}

// ---------- generic (non-retrying) matchers ----------
function genericMatchers(received, negate, message) {
  const check = (pass, name, args, expected, rec = show(received), extra) => { if (pass === negate) fail(negate, name, args, expected, rec, message, extra); };
  return {
    toBe: (e) => check(Object.is(received, e), 'toBe', 'expected', show(e), show(received), !negate && typeof e !== 'object' ? '' : ''),
    toEqual: (e) => check(equal(received, e, false), 'toEqual', 'expected', show(e)),
    toStrictEqual: (e) => check(equal(received, e, true), 'toStrictEqual', 'expected', show(e)),
    toMatchObject: (e) => check(partial(received, e), 'toMatchObject', 'expected', show(e)),
    toContain: (e) => check(received != null && (typeof received === 'string' ? received.includes(e) : [...received].includes(e)), 'toContain', 'expected', show(e)),
    toContainEqual: (e) => check([...(received ?? [])].some((x) => equal(x, e)), 'toContainEqual', 'expected', show(e)),
    toMatch: (e) => check(typeof received === 'string' && (typeof e === 'string' ? received.includes(e) : (e.lastIndex = 0, e.test(received))), 'toMatch', 'expected', typeof e === 'string' ? show(e) : String(e)),
    toBeDefined: () => check(received !== undefined, 'toBeDefined', '', 'defined'),
    toBeUndefined: () => check(received === undefined, 'toBeUndefined', '', 'undefined'),
    toBeNull: () => check(received === null, 'toBeNull', '', 'null'),
    toBeTruthy: () => check(!!received, 'toBeTruthy', '', 'truthy'),
    toBeFalsy: () => check(!received, 'toBeFalsy', '', 'falsy'),
    toBeNaN: () => check(Number.isNaN(received), 'toBeNaN', '', 'NaN'),
    toBeGreaterThan: (e) => check(received > e, 'toBeGreaterThan', 'expected', `> ${e}`),
    toBeGreaterThanOrEqual: (e) => check(received >= e, 'toBeGreaterThanOrEqual', 'expected', `>= ${e}`),
    toBeLessThan: (e) => check(received < e, 'toBeLessThan', 'expected', `< ${e}`),
    toBeLessThanOrEqual: (e) => check(received <= e, 'toBeLessThanOrEqual', 'expected', `<= ${e}`),
    toBeCloseTo: (e, d = 2) => check(Math.abs(received - e) < 10 ** -d / 2, 'toBeCloseTo', 'expected, precision', show(e)),
    toHaveLength: (e) => check(received?.length === e, 'toHaveLength', 'expected', String(e), String(received?.length)),
    toHaveProperty: (p, v) => {
      const keys = Array.isArray(p) ? p : String(p).split('.');
      let cur = received, found = true;
      for (const k of keys) { if (cur != null && Object.prototype.hasOwnProperty.call(Object(cur), k)) cur = cur[k]; else { found = false; break; } }
      check(found && (v === undefined || equal(cur, v)), 'toHaveProperty', 'path', v === undefined ? `path ${show(p)}` : show(v), found ? show(cur) : show(received));
    },
    toBeInstanceOf: (c) => check(received instanceof c, 'toBeInstanceOf', 'expected', c?.name, received?.constructor?.name),
    toThrow: (e) => {
      let error, threw = false;
      if (typeof received === 'function') { try { received(); } catch (x) { error = x; threw = true; } } else if (received instanceof Error) { error = received; threw = true; }
      const ok = threw && (e === undefined || (typeof e === 'string' ? String(error?.message).includes(e) : e instanceof RegExp ? e.test(String(error?.message)) : typeof e === 'function' ? error instanceof e : equal(error?.message, e?.message)));
      check(ok, 'toThrow', 'expected', e === undefined ? 'a thrown error' : String(e), threw ? show(String(error?.message)) : 'function did not throw');
    },
    toThrowError: (e) => genericMatchers(received, negate, message).toThrow(e),
    toBeOK: () => {
      if (!received || typeof received.status !== 'function') throw new AssertionError('expect(received).toBeOK()\n\nreceived value must be an APIResponse');
      check(received.ok(), 'toBeOK', '', 'status 2xx', `${received.status()} ${received.statusText?.() ?? ''}`.trim());
    },
  };
}

// ---------- web-first assertions ----------
const stateText = (els) => (els.length ? (isVisible(els[0]) ? 'visible' : 'hidden') : '<element(s) not found>');

function locatorProbes(loc, run) {
  const resolve = () => loc._resolve();
  const strictOne = (name) => {
    const els = resolve();
    if (els.length > 1) {
      const err = new Error(`Error: strict mode violation: ${loc} resolved to ${els.length} elements`);
      err.strict = true; throw err;
    }
    return els[0];
  };
  const text = (el, o) => (o?.useInnerText ? el.innerText : el.textContent) ?? '';
  const matchText = (actual, expected, contain, o) => {
    if (expected instanceof RegExp) { const re = o?.ignoreCase ? new RegExp(expected.source, expected.flags.replace('i', '') + 'i') : expected; re.lastIndex = 0; return re.test(actual); }
    const a = o?.ignoreCase ? norm(actual).toLowerCase() : norm(actual);
    const e = o?.ignoreCase ? norm(expected).toLowerCase() : norm(expected);
    return contain ? a.includes(e) : a === e;
  };
  const textProbe = (name, contain) => (expected, o = {}) => () => {
    if (Array.isArray(expected)) {
      const els = resolve();
      const texts = els.map((el) => norm(text(el, o)));
      const pass = contain
        ? (() => { let i = 0; for (const t of texts) if (i < expected.length && matchText(t, expected[i], true, o)) i++; return i === expected.length; })()
        : texts.length === expected.length && expected.every((e, i) => matchText(texts[i], e, false, o));
      return { pass, expected: show(expected), received: show(texts) };
    }
    const el = strictOne(name);
    if (!el) return { pass: false, expected: show(expected), received: '<element(s) not found>', missing: true };
    const t = text(el, o);
    return { pass: matchText(t, expected, contain, o), expected: show(expected), received: show(norm(t)) };
  };
  const stateProbe = (label, test) => (o = {}) => () => {
    const el = strictOne(label);
    if (!el) return { pass: false, expected: label, received: '<element(s) not found>', missing: true };
    const pass = test(el, o);
    return { pass, expected: label, received: pass ? label : `not ${label}` };
  };
  return {
    toBeVisible: (o = {}) => () => {
      const el = strictOne('toBeVisible');
      const want = o.visible ?? true;
      return { pass: !!el && isVisible(el) === want, expected: want ? 'visible' : 'hidden', received: stateText(el ? [el] : []), missing: !el };
    },
    toBeHidden: () => () => { const el = strictOne('toBeHidden'); return { pass: !el || !isVisible(el), expected: 'hidden', received: stateText(el ? [el] : []) }; },
    toBeAttached: (o = {}) => () => { const el = strictOne('toBeAttached'); const want = o.attached ?? true; return { pass: !!el === want, expected: want ? 'attached' : 'detached', received: el ? 'attached' : 'detached' }; },
    toBeEnabled: (o = {}) => stateProbe('enabled', (el) => !isDisabled(el) === (o.enabled ?? true))(o),
    toBeDisabled: stateProbe('disabled', (el) => isDisabled(el)),
    toBeEditable: (o = {}) => stateProbe('editable', (el) => (!isDisabled(el) && !el.readOnly) === (o.editable ?? true))(o),
    toBeChecked: (o = {}) => stateProbe(o.checked === false ? 'unchecked' : 'checked', (el) => (el.getAttribute('aria-checked') ? el.getAttribute('aria-checked') === 'true' : !!el.checked) === (o.checked ?? true))(o),
    toBeFocused: stateProbe('focused', (el) => el.ownerDocument.activeElement === el),
    toBeEmpty: stateProbe('empty', (el) => (['input', 'textarea'].includes(el.localName) ? !el.value : !norm(el.textContent))),
    toBeInViewport: stateProbe('in viewport', (el) => { const r = el.getBoundingClientRect(); const w = el.ownerDocument.defaultView; return r.bottom > 0 && r.right > 0 && r.top < w.innerHeight && r.left < w.innerWidth && r.width > 0; }),
    toHaveText: textProbe('toHaveText', false),
    toContainText: textProbe('toContainText', true),
    toHaveValue: (expected) => () => { const el = strictOne('toHaveValue'); if (!el) return { pass: false, expected: show(expected), received: '<element(s) not found>', missing: true }; const v = el.value ?? ''; return { pass: expected instanceof RegExp ? expected.test(v) : v === String(expected), expected: show(expected), received: show(v) }; },
    toHaveValues: (expected) => () => { const el = strictOne('toHaveValues'); if (!el) return { pass: false, expected: show(expected), received: '<element(s) not found>', missing: true }; const v = [...(el.selectedOptions ?? [])].map((o) => o.value); return { pass: v.length === expected.length && expected.every((e, i) => (e instanceof RegExp ? e.test(v[i]) : e === v[i])), expected: show(expected), received: show(v) }; },
    toHaveAttribute: (name, expected) => () => {
      const el = strictOne('toHaveAttribute');
      if (!el) return { pass: false, expected: show(expected ?? name), received: '<element(s) not found>', missing: true };
      const v = el.getAttribute(name);
      if (expected === undefined) return { pass: v !== null, expected: `attribute "${name}"`, received: v === null ? 'none' : show(v) };
      return { pass: v !== null && (expected instanceof RegExp ? expected.test(v) : v === String(expected)), expected: show(expected), received: show(v) };
    },
    toHaveClass: (expected) => () => {
      if (Array.isArray(expected)) { const cls = resolve().map((e) => e.className); return { pass: cls.length === expected.length && expected.every((x, i) => (x instanceof RegExp ? x.test(cls[i]) : norm(cls[i]) === norm(x))), expected: show(expected), received: show(cls) }; }
      const el = strictOne('toHaveClass');
      if (!el) return { pass: false, expected: show(expected), received: '<element(s) not found>', missing: true };
      const c = el.getAttribute('class') ?? '';
      return { pass: expected instanceof RegExp ? expected.test(c) : norm(c) === norm(expected), expected: show(expected), received: show(c) };
    },
    toContainClass: (expected) => () => { const el = strictOne('toContainClass'); if (!el) return { pass: false, expected: show(expected), received: '<element(s) not found>', missing: true }; const want = String(expected).split(/\s+/).filter(Boolean); return { pass: want.every((w) => el.classList.contains(w)), expected: show(expected), received: show(el.className) }; },
    toHaveId: (expected) => () => { const el = strictOne('toHaveId'); return { pass: !!el && (expected instanceof RegExp ? expected.test(el.id) : el.id === expected), expected: show(expected), received: el ? show(el.id) : '<element(s) not found>', missing: !el }; },
    toHaveCSS: (prop, expected) => () => { const el = strictOne('toHaveCSS'); if (!el) return { pass: false, expected: show(expected), received: '<element(s) not found>', missing: true }; const v = el.ownerDocument.defaultView.getComputedStyle(el).getPropertyValue(prop); return { pass: expected instanceof RegExp ? expected.test(v) : v === expected, expected: show(expected), received: show(v) }; },
    toHaveJSProperty: (prop, expected) => () => { const el = strictOne('toHaveJSProperty'); return { pass: !!el && equal(el[prop], expected), expected: show(expected), received: el ? show(el[prop]) : '<element(s) not found>' }; },
    toHaveAccessibleName: (expected) => () => { const el = strictOne('toHaveAccessibleName'); const n = el ? accessibleName(el) : ''; return { pass: !!el && (expected instanceof RegExp ? expected.test(n) : n === norm(expected)), expected: show(expected), received: el ? show(n) : '<element(s) not found>' }; },
    toHaveRole: (expected) => () => { const el = strictOne('toHaveRole'); const r = el ? roleOf(el) : null; return { pass: r === expected, expected: show(expected), received: el ? show(r) : '<element(s) not found>' }; },
    toHaveCount: (expected) => () => { const n = resolve().length; return { pass: n === expected, expected: String(expected), received: String(n) }; },
    toHaveScreenshot: () => () => { throw new Unsupported('toHaveScreenshot', 'visual comparison needs the real browser runner'); },
  };
}

function pageProbes(page) {
  return {
    toHaveURL: (expected, o = {}) => () => {
      const url = page.url();
      let pass;
      if (expected instanceof RegExp) { expected.lastIndex = 0; pass = expected.test(url); }
      else if (typeof expected === 'function') pass = !!expected(new URL(url));
      else { const full = new URL(expected, page._run.baseURL).href; pass = o.ignoreCase ? url.toLowerCase() === full.toLowerCase() : url === full; }
      return { pass, expected: show(expected), received: show(url) };
    },
    toHaveTitle: (expected) => () => { const t = page._doc.title; return { pass: expected instanceof RegExp ? expected.test(t) : norm(t) === norm(expected), expected: show(expected), received: show(t) }; },
    toHaveScreenshot: () => () => { throw new Unsupported('toHaveScreenshot', 'visual comparison needs the real browser runner'); },
  };
}

async function retry(run, kind, subject, name, args, negate, timeout, probe, message) {
  const deadline = Date.now() + timeout;
  let last;
  for (;;) {
    const page = subject._page ?? subject;
    if (page._closed || run.aborted) throw new Error(`${kind}.${name}: Target page, context or browser has been closed`);
    try {
      last = probe();
    } catch (e) {
      if (e.strict) {
        const body = `expect(${kind}).${negate ? 'not.' : ''}${name}(${args}) failed\n\nLocator: ${subject}\n${e.message}`;
        throw new AssertionError(message ? `${message}\n\n${body}` : body);
      }
      throw e;
    }
    if (last.pass !== negate) return;
    if (Date.now() >= deadline) break;
    await sleep(100);
  }
  const label = kind === 'locator' ? `Locator: ${subject}\n` : '';
  const expected = `${negate ? 'not ' : ''}${last.expected}`;
  const body = `expect(${kind}).${negate ? 'not.' : ''}${name}(${args}) failed\n\n${label}Expected: ${expected}\nReceived: ${last.received}\nTimeout: ${timeout}ms\n\nCall log:\n  - Expect "${negate ? 'not ' : ''}${name}" with timeout ${timeout}ms${kind === 'locator' ? `\n  - waiting for ${subject}` : ''}${last.missing ? '' : `\n    ${Math.max(1, Math.round(timeout / 100))} × unexpected value ${last.received}`}`;
  throw new AssertionError(message ? `${message}\n\n${body}` : body);
}

const ARGS = { toHaveText: 'expected', toContainText: 'expected', toHaveValue: 'expected', toHaveValues: 'expected', toHaveAttribute: 'expected', toHaveClass: 'expected', toHaveCount: 'expected', toHaveURL: 'expected', toHaveTitle: 'expected', toHaveId: 'expected', toHaveCSS: 'expected', toHaveJSProperty: 'expected', toHaveAccessibleName: 'expected', toHaveRole: 'expected', toContainClass: 'expected' };
const optionsOf = (name, args) => {
  const last = args.at(-1);
  const takesValue = ['toHaveText', 'toContainText', 'toHaveValue', 'toHaveValues', 'toHaveClass', 'toHaveCount', 'toHaveURL', 'toHaveTitle', 'toHaveId', 'toHaveAccessibleName', 'toHaveRole', 'toContainClass'].includes(name) ? 1 : ['toHaveAttribute', 'toHaveCSS', 'toHaveJSProperty'].includes(name) ? 2 : 0;
  return args.length > takesValue && last && typeof last === 'object' && !(last instanceof RegExp) && !Array.isArray(last) ? last : {};
};

function webFirst(run, subject, negate, message, isSoft, defaults = {}) {
  const kind = subject instanceof Page ? 'page' : 'locator';
  const probes = kind === 'page' ? pageProbes(subject) : locatorProbes(subject, run);
  const out = {};
  for (const name of Object.keys(probes)) {
    out[name] = (...args) => soften(run, isSoft, async () => {
      const o = optionsOf(name, args);
      const timeout = o.timeout ?? defaults.timeout ?? run.expectTimeout();
      await retry(run, kind, subject, name, ARGS[name] ?? '', negate, timeout, probes[name](...args), message);
    });
  }
  return out;
}

/** expect.soft: record the failure and carry on; the test fails at its end. */
function soften(run, isSoft, fn) {
  if (!isSoft) return fn();
  const record = (e) => { run.softError(e); };
  try {
    const r = fn();
    return r && typeof r.then === 'function' ? r.catch(record) : r;
  } catch (e) { record(e); return undefined; }
}

function wrapGeneric(run, matchers, isSoft) {
  const out = {};
  for (const [k, fn] of Object.entries(matchers)) out[k] = (...a) => soften(run, isSoft, () => fn(...a));
  return out;
}

function asyncGeneric(run, promise, mode, negate, message, isSoft) {
  const out = {};
  for (const name of Object.keys(genericMatchers(undefined, false))) {
    out[name] = (...args) => soften(run, isSoft, async () => {
      let value, error, threw = false;
      try { value = await promise; } catch (x) { error = x; threw = true; }
      if (mode === 'rejects' && !threw) throw new AssertionError(`expect(received).rejects.${name}()\n\nReceived promise resolved instead of rejected\nResolved to value: ${show(value)}`);
      if (mode === 'resolves' && threw) throw new AssertionError(`expect(received).resolves.${name}()\n\nReceived promise rejected instead of resolved\nRejected to value: ${show(error?.message ?? error)}`);
      const subject = mode === 'rejects' ? (name === 'toThrow' ? () => { throw error; } : error) : value;
      return genericMatchers(subject, negate, message)[name](...args);
    });
  }
  return out;
}

export function createExpect(run) {
  const custom = {};
  const make = (isSoft, defaults = {}) => {
    const expect = (received, messageOrOptions) => {
      const message = typeof messageOrOptions === 'string' ? messageOrOptions : messageOrOptions?.message;
      const isWeb = received instanceof Locator || received instanceof Page;
      const base = (negate) => {
        const m = { ...wrapGeneric(run, genericMatchers(received, negate, message), isSoft) };
        if (isWeb) Object.assign(m, webFirst(run, received, negate, message, isSoft, defaults));
        for (const [name, fn] of Object.entries(custom)) {
          m[name] = (...args) => soften(run, isSoft, async () => {
            const r = await fn.call({ isNot: negate, utils: {} }, received, ...args);
            if (!!r.pass === negate) throw new AssertionError(typeof r.message === 'function' ? r.message() : String(r.message ?? `${name} failed`));
          });
        }
        m.toPass = (o = {}) => soften(run, isSoft, () => toPass(run, received, o, message));
        return m;
      };
      const m = base(false);
      m.not = base(true);
      m.resolves = asyncGeneric(run, received, 'resolves', false, message, isSoft);
      m.resolves.not = asyncGeneric(run, received, 'resolves', true, message, isSoft);
      m.rejects = asyncGeneric(run, received, 'rejects', false, message, isSoft);
      m.rejects.not = asyncGeneric(run, received, 'rejects', true, message, isSoft);
      return m;
    };
    let soft;
    Object.defineProperty(expect, 'soft', { get: () => (isSoft ? expect : (soft ??= make(true, defaults))) });
    expect.poll = (fn, o = {}) => pollMatchers(run, fn, { timeout: defaults.timeout, ...(typeof o === 'string' ? { message: o } : o) }, isSoft);
    expect.configure = (o = {}) => make(o.soft ?? isSoft, { ...defaults, ...o });
    expect.extend = (matchers) => { Object.assign(custom, matchers); return expect; };
    expect.any = (c) => new Asymmetric('Any', (v) => (c === String ? typeof v === 'string' || v instanceof String : c === Number ? typeof v === 'number' || v instanceof Number : c === Boolean ? typeof v === 'boolean' : c === Function ? typeof v === 'function' : v instanceof c), c?.name);
    expect.anything = () => new Asymmetric('Anything', (v) => v !== null && v !== undefined);
    expect.stringContaining = (s) => new Asymmetric('StringContaining', (v) => typeof v === 'string' && v.includes(s), s);
    expect.stringMatching = (re) => new Asymmetric('StringMatching', (v) => typeof v === 'string' && new RegExp(re).test(v), String(re));
    expect.objectContaining = (o) => new Asymmetric('ObjectContaining', (v) => partial(v, o), o);
    expect.arrayContaining = (arr) => new Asymmetric('ArrayContaining', (v) => Array.isArray(v) && arr.every((x) => v.some((y) => equal(y, x))), arr);
    expect.closeTo = (n, d = 2) => new Asymmetric('CloseTo', (v) => Math.abs(v - n) < 10 ** -d / 2, n);
    return expect;
  };
  return make(false);
}

function pollMatchers(run, fn, o, isSoft) {
  const timeout = o.timeout ?? run.expectTimeout();
  const intervals = o.intervals ?? [100, 250, 500, 1000];
  const build = (negate) => {
    const out = {};
    for (const name of Object.keys(genericMatchers(undefined, false))) {
      out[name] = (...args) => soften(run, isSoft, async () => {
        const deadline = Date.now() + timeout;
        let last, i = 0;
        for (;;) {
          if (run.aborted) throw new Error('expect.poll: Target page, context or browser has been closed');
          try { const v = await fn(); genericMatchers(v, negate, undefined)[name](...args); return; } catch (e) { last = e; }
          if (Date.now() >= deadline) break;
          await sleep(Math.min(intervals[Math.min(i++, intervals.length - 1)], Math.max(1, deadline - Date.now())));
        }
        const inner = String(last?.message ?? last);
        const body = `${inner}\n\nCall Log:\n- Expect.poll "${negate ? 'not ' : ''}${name}" with timeout ${timeout}ms\n- Timeout ${timeout}ms exceeded while waiting on the predicate`;
        throw new AssertionError(o.message ? `${o.message}\n\n${body}` : body);
      });
    }
    return out;
  };
  const m = build(false);
  m.not = build(true);
  return m;
}

async function toPass(run, fn, o, message) {
  const timeout = o.timeout ?? 0;
  const intervals = o.intervals ?? [100, 250, 500, 1000];
  const deadline = timeout ? Date.now() + timeout : Infinity;
  let last, i = 0;
  for (;;) {
    if (run.aborted) throw new Error('expect.toPass: Target page, context or browser has been closed');
    try { await fn(); return; } catch (e) { last = e; if (e?.name === 'UnsupportedError') throw e; }
    if (Date.now() >= deadline) break;
    await sleep(Math.min(intervals[Math.min(i++, intervals.length - 1)], Math.max(1, deadline - Date.now())));
  }
  const body = `expect(received).toPass(expected)\n\nTimeout ${timeout}ms exceeded while waiting on the predicate\n\nCall log:\n  - Expect "toPass" with timeout ${timeout}ms\n\nError: ${String(last?.message ?? last)}`;
  const err = new AssertionError(message ? `${message}\n\n${body}` : body);
  err.stack = `${err.name}: ${err.message}\n${(last?.stack ?? '').split('\n').slice(1).join('\n')}`;
  throw err;
}

export { TimeoutError };
