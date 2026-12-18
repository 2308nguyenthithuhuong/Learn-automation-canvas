// DOM side of the in-browser Playwright runner: resolving locators to elements, visibility,
// ARIA roles and accessible names. Written from the public Playwright documentation of how
// locators behave (getByRole / getByText / filter / nth …), not from Playwright's source.

export const norm = (s) => String(s ?? '').replace(/[\s\u200b\u00a0]+/g, ' ').trim();

// ---------- visibility ----------
/** Playwright: visible = non-empty bounding box and not `visibility: hidden`. */
export function isVisible(el) {
  if (!el || !el.isConnected || el.nodeType !== 1) return false;
  const win = el.ownerDocument.defaultView;
  if (!win) return false;
  if (el.localName === 'option' || el.localName === 'optgroup') {
    const select = el.closest('select');
    return select ? isVisible(select) : false;
  }
  const style = win.getComputedStyle(el);
  if (style.display === 'contents') {
    for (const child of el.childNodes) {
      if (child.nodeType === 1 && isVisible(child)) return true;
      if (child.nodeType === 3 && child.textContent.trim()) {
        const range = el.ownerDocument.createRange();
        range.selectNodeContents(child);
        const r = range.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) return true;
      }
    }
    return false;
  }
  if (style.visibility !== 'visible') return false;
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.height > 0;
}

const hiddenForA11y = (el) => {
  for (let e = el; e && e.nodeType === 1; e = e.parentElement) {
    if (e.getAttribute('aria-hidden') === 'true') return true;
    if (e.hidden) return true;
    const style = e.ownerDocument.defaultView.getComputedStyle(e);
    if (style.display === 'none') return true;
    if (e === el && style.visibility === 'hidden') return true;
  }
  return false;
};

// ---------- roles ----------
const INPUT_ROLES = { button: 'button', submit: 'button', reset: 'button', image: 'button', checkbox: 'checkbox', radio: 'radio', range: 'slider', number: 'spinbutton' };

export function roleOf(el) {
  const explicit = (el.getAttribute('role') ?? '').trim().split(/\s+/)[0];
  if (explicit) return explicit;
  const tag = el.localName;
  switch (tag) {
    case 'button': return 'button';
    case 'a': case 'area': return el.hasAttribute('href') ? 'link' : null;
    case 'input': {
      const type = (el.getAttribute('type') ?? 'text').toLowerCase();
      if (INPUT_ROLES[type]) return INPUT_ROLES[type];
      if (type === 'search') return el.hasAttribute('list') ? 'combobox' : 'searchbox';
      if (['text', 'email', 'tel', 'url', ''].includes(type)) return el.hasAttribute('list') ? 'combobox' : 'textbox';
      return null;
    }
    case 'textarea': return 'textbox';
    case 'select': return el.multiple || el.size > 1 ? 'listbox' : 'combobox';
    case 'option': return 'option';
    case 'h1': case 'h2': case 'h3': case 'h4': case 'h5': case 'h6': return 'heading';
    case 'img': return el.getAttribute('alt') === '' ? 'presentation' : 'img';
    case 'nav': return 'navigation';
    case 'main': return 'main';
    case 'aside': return 'complementary';
    case 'header': return el.closest('article, aside, main, nav, section') ? null : 'banner';
    case 'footer': return el.closest('article, aside, main, nav, section') ? null : 'contentinfo';
    case 'section': return el.hasAttribute('aria-label') || el.hasAttribute('aria-labelledby') ? 'region' : null;
    case 'form': return 'form';
    case 'ul': case 'ol': case 'menu': return 'list';
    case 'li': return 'listitem';
    case 'table': return 'table';
    case 'thead': case 'tbody': case 'tfoot': return 'rowgroup';
    case 'tr': return 'row';
    case 'td': return el.closest('table')?.getAttribute('role') === 'grid' ? 'gridcell' : 'cell';
    case 'th': return el.getAttribute('scope') === 'row' ? 'rowheader' : 'columnheader';
    case 'dialog': return 'dialog';
    case 'article': return 'article';
    case 'hr': return 'separator';
    case 'progress': return 'progressbar';
    case 'output': return 'status';
    case 'fieldset': case 'details': return 'group';
    case 'p': return 'paragraph';
    case 'dl': return 'list';
    case 'caption': return 'caption';
    default: return null;
  }
}

const NAME_FROM_CONTENT = new Set(['button', 'cell', 'checkbox', 'columnheader', 'gridcell', 'heading', 'link', 'menuitem', 'menuitemcheckbox', 'menuitemradio', 'option', 'radio', 'row', 'rowheader', 'switch', 'tab', 'tooltip', 'treeitem', 'listitem', 'paragraph', 'caption']);

function contentText(node, doc, inside) {
  let out = '';
  for (const child of node.childNodes) {
    if (child.nodeType === 3) out += child.textContent;
    else if (child.nodeType === 1) {
      if (['script', 'style', 'template', 'noscript'].includes(child.localName)) continue;
      if (hiddenForA11y(child)) continue;
      const label = child.getAttribute('aria-label');
      if (label && label.trim()) { out += ` ${label} `; continue; }
      if (child.localName === 'input' || child.localName === 'textarea') { out += ` ${child.value ?? ''} `; continue; }
      if (child.localName === 'select') { out += ` ${child.selectedOptions?.[0]?.textContent ?? ''} `; continue; }
      if (child.localName === 'img') { out += ` ${child.getAttribute('alt') ?? ''} `; continue; }
      const display = child.ownerDocument.defaultView.getComputedStyle(child).display;
      const block = display !== 'inline' && display !== 'contents';
      out += (block ? ' ' : '') + contentText(child, doc, inside) + (block ? ' ' : '');
    }
  }
  return out;
}

/** A simplified accessible-name computation (aria-labelledby, aria-label, labels, alt, content, title). */
export function accessibleName(el, nested = false) {
  const doc = el.ownerDocument;
  const labelledBy = el.getAttribute('aria-labelledby');
  if (labelledBy && !nested) {
    const text = labelledBy.split(/\s+/).map((id) => doc.getElementById(id)).filter(Boolean).map((e) => norm(contentText(e, doc) || e.getAttribute('aria-label') || '')).join(' ');
    if (norm(text)) return norm(text);
  }
  const label = el.getAttribute('aria-label');
  if (label && label.trim()) return norm(label);
  const tag = el.localName;
  if (tag === 'input' || tag === 'textarea' || tag === 'select') {
    const type = (el.getAttribute('type') ?? '').toLowerCase();
    if (['button', 'submit', 'reset'].includes(type)) return norm(el.value || (type === 'submit' ? 'Submit' : type === 'reset' ? 'Reset' : ''));
    if (type === 'image') return norm(el.getAttribute('alt') ?? el.value ?? 'Submit');
    const labels = [...(el.labels ?? [])].map((l) => norm(contentTextExcept(l, el)));
    if (labels.some(Boolean)) return labels.filter(Boolean).join(' ');
    return norm(el.getAttribute('title') ?? el.getAttribute('placeholder') ?? '');
  }
  if (tag === 'img') return norm(el.getAttribute('alt') ?? el.getAttribute('title') ?? '');
  if (tag === 'fieldset') { const legend = el.querySelector(':scope > legend'); if (legend) return norm(contentText(legend, doc)); }
  if (tag === 'table') { const caption = el.querySelector(':scope > caption'); if (caption) return norm(contentText(caption, doc)); }
  const role = roleOf(el);
  if (NAME_FROM_CONTENT.has(role) || nested) {
    const text = norm(contentText(el, doc));
    if (text) return text;
  }
  return norm(el.getAttribute('title') ?? '');
}

function contentTextExcept(label, control) {
  const clone = label.cloneNode(true);
  // Text of a label, without the value of the control it wraps.
  for (const c of clone.querySelectorAll('input, select, textarea')) c.remove();
  return contentText(clone, label.ownerDocument) || label.textContent;
}

// ---------- text matching ----------
/** Playwright's matching rules: string = case-insensitive substring (exact: whole string), RegExp = test. */
export function textMatches(value, expected, exact) {
  const text = norm(value);
  if (expected instanceof RegExp) { expected.lastIndex = 0; return expected.test(text); }
  const want = norm(expected);
  return exact ? text === want : text.toLowerCase().includes(want.toLowerCase());
}

function elementText(el) {
  if (el.localName === 'input' && ['button', 'submit', 'reset'].includes((el.getAttribute('type') ?? '').toLowerCase())) return el.value;
  return el.textContent;
}

const SKIP_TEXT = new Set(['script', 'style', 'template', 'noscript', 'head', 'title', 'meta', 'link', 'html']);

function allElements(scope) {
  const out = [];
  const root = scope.nodeType === 9 ? scope.documentElement : scope;
  if (!root) return out;
  if (scope.nodeType !== 9) out.push(root);
  for (const el of root.querySelectorAll('*')) out.push(el);
  return out;
}

function byText(scope, expected, exact) {
  const matched = allElements(scope).filter((el) => !SKIP_TEXT.has(el.localName) && el.localName !== 'body' && textMatches(elementText(el), expected, exact));
  const set = new Set(matched);
  // Keep the smallest elements: drop any match that has a matching descendant.
  return matched.filter((el) => ![...el.querySelectorAll('*')].some((child) => set.has(child)));
}

// ---------- locator resolution ----------
const unique = (els) => {
  const seen = new Set();
  const out = [];
  for (const e of els) if (e && !seen.has(e)) { seen.add(e); out.push(e); }
  return out;
};
const docOrder = (els) => unique(els).sort((a, b) => (a === b ? 0 : a.compareDocumentPosition(b) & 4 ? -1 : 1));

let markerSeq = 0;
const PSEUDO_RE = /:(has-text|text-is|text|visible)(?:\((["'])(.*?)\2\))?/g;

/** CSS, plus Playwright's :has-text() / :text() / :text-is() / :visible anywhere in the selector. */
function queryCss(scope, selector) {
  const doc = scope.nodeType === 9 ? scope : scope.ownerDocument;
  const marks = [];
  let css = selector.replace(PSEUDO_RE, (all, name, _q, arg) => {
    if (name !== 'visible' && arg === undefined) return all;
    const attr = `data-lacpw-${++markerSeq}`;
    const els = allElements(doc).filter((el) => {
      if (SKIP_TEXT.has(el.localName)) return false;
      if (name === 'visible') return isVisible(el);
      if (name === 'has-text') return textMatches(el.textContent, arg, false);
      if (name === 'text-is') return norm(elementText(el)) === norm(arg);
      return byText(el, arg, false).includes(el);
    });
    for (const el of els) el.setAttribute(attr, '');
    marks.push([attr, els]);
    return `[${attr}]`;
  });
  if (!css.trim() || /[>+~ ]$/.test(css)) css += '*';
  try {
    return [...scope.querySelectorAll(css)];
  } catch {
    throw new Error(`Unexpected token in selector "${selector}" — not a valid CSS selector`);
  } finally {
    for (const [attr, els] of marks) for (const el of els) el.removeAttribute(attr);
  }
}

function querySelectorString(scope, selector) {
  const parts = splitChain(selector);
  let current = [scope];
  for (const raw of parts) {
    const part = raw.trim();
    let m;
    if ((m = /^nth=(-?\d+)$/.exec(part))) { const i = Number(m[1]); current = [i < 0 ? current.at(i) : current[i]].filter(Boolean); continue; }
    if ((m = /^visible=(true|false)$/.exec(part))) { current = current.filter((e) => isVisible(e) === (m[1] === 'true')); continue; }
    current = docOrder(current.flatMap((s) => {
      if ((m = /^text=(.*)$/s.exec(part))) {
        const t = m[1].trim();
        const q = /^(["'])(.*)\1$/.exec(t);
        const re = /^\/(.*)\/([a-z]*)$/.exec(t);
        return byText(s, re ? new RegExp(re[1], re[2]) : q ? q[2] : t, !!q);
      }
      if ((m = /^css=(.*)$/s.exec(part))) return queryCss(s, m[1]);
      if ((m = /^id=(.*)$/s.exec(part))) return queryCss(s, `[id="${m[1]}"]`);
      if ((m = /^data-testid=(.*)$/s.exec(part))) return queryCss(s, `[data-testid="${m[1]}"]`);
      if (/^(xpath=|\/\/|\.\.)/.test(part)) return queryXPath(s, part.replace(/^xpath=/, ''));
      return queryCss(s, part);
    }));
  }
  return current.filter((e) => e !== scope || scope.nodeType !== 9);
}

function splitChain(selector) {
  const parts = [];
  let depth = 0, quote = null, start = 0;
  for (let i = 0; i < selector.length; i++) {
    const c = selector[i];
    if (quote) { if (c === quote && selector[i - 1] !== '\\') quote = null; continue; }
    if (c === '"' || c === "'") quote = c;
    else if (c === '(' || c === '[') depth++;
    else if (c === ')' || c === ']') depth--;
    else if (depth === 0 && selector.startsWith('>>', i)) { parts.push(selector.slice(start, i)); start = i + 2; i++; }
  }
  parts.push(selector.slice(start));
  return parts;
}

function queryXPath(scope, xpath) {
  const doc = scope.nodeType === 9 ? scope : scope.ownerDocument;
  const result = doc.evaluate(xpath, scope, null, 7 /* ORDERED_NODE_SNAPSHOT_TYPE */, null);
  const out = [];
  for (let i = 0; i < result.snapshotLength; i++) { const n = result.snapshotItem(i); if (n.nodeType === 1) out.push(n); }
  return out;
}

function byRole(scope, role, opts = {}) {
  return allElements(scope).filter((el) => {
    if (roleOf(el) !== role) return false;
    if (!opts.includeHidden && hiddenForA11y(el)) return false;
    if (opts.name !== undefined && !textMatches(accessibleName(el), opts.name, opts.exact)) return false;
    if (opts.checked !== undefined) {
      const checked = el.getAttribute('aria-checked') ?? (el.checked !== undefined ? String(!!el.checked) : 'false');
      if ((checked === 'true') !== !!opts.checked) return false;
    }
    if (opts.disabled !== undefined && isDisabled(el) !== !!opts.disabled) return false;
    if (opts.expanded !== undefined && (el.getAttribute('aria-expanded') === 'true') !== !!opts.expanded) return false;
    if (opts.selected !== undefined && ((el.getAttribute('aria-selected') === 'true') || !!el.selected) !== !!opts.selected) return false;
    if (opts.pressed !== undefined && (el.getAttribute('aria-pressed') === 'true') !== !!opts.pressed) return false;
    if (opts.level !== undefined) {
      const level = Number(el.getAttribute('aria-level') ?? (/^h([1-6])$/.exec(el.localName)?.[1] ?? 0));
      if (level !== opts.level) return false;
    }
    return true;
  });
}

function byLabel(scope, text, exact) {
  const doc = scope.nodeType === 9 ? scope : scope.ownerDocument;
  const out = [];
  for (const label of allElements(doc).filter((e) => e.localName === 'label')) {
    if (!textMatches(contentTextExcept(label, null), text, exact)) continue;
    if (label.control) out.push(label.control);
  }
  for (const el of allElements(scope)) {
    const aria = el.getAttribute('aria-label');
    if (aria && textMatches(aria, text, exact)) out.push(el);
    const by = el.getAttribute('aria-labelledby');
    if (by) {
      const t = by.split(/\s+/).map((id) => doc.getElementById(id)?.textContent ?? '').join(' ');
      if (textMatches(t, text, exact)) out.push(el);
    }
  }
  return docOrder(out.filter((el) => scope.nodeType === 9 || scope.contains(el)));
}

const attrQuery = (scope, attr, value, exact) => allElements(scope).filter((el) => el.hasAttribute(attr) && textMatches(el.getAttribute(attr), value, exact));

export function isDisabled(el) {
  if (el.getAttribute('aria-disabled') === 'true') return true;
  if (!['button', 'input', 'select', 'textarea', 'option', 'optgroup', 'fieldset'].includes(el.localName)) {
    return !!el.closest('[aria-disabled="true"]');
  }
  if (el.disabled) return true;
  const fieldset = el.closest('fieldset[disabled]');
  return !!fieldset && !fieldset.querySelector(':scope > legend')?.contains(el);
}

/** Resolve a chain of locator steps to elements, starting from `scopes`. */
export function resolveSteps(steps, scopes) {
  let current = scopes;
  for (const step of steps) {
    switch (step.kind) {
      case 'css': current = docOrder(current.flatMap((s) => querySelectorString(s, step.selector))); break;
      case 'role': current = docOrder(current.flatMap((s) => byRole(s, step.role, step.opts))); break;
      case 'text': current = docOrder(current.flatMap((s) => byText(s, step.text, step.exact))); break;
      case 'label': current = docOrder(current.flatMap((s) => byLabel(s, step.text, step.exact))); break;
      case 'placeholder': current = docOrder(current.flatMap((s) => attrQuery(s, 'placeholder', step.text, step.exact))); break;
      case 'alt': current = docOrder(current.flatMap((s) => attrQuery(s, 'alt', step.text, step.exact))); break;
      case 'title': current = docOrder(current.flatMap((s) => attrQuery(s, 'title', step.text, step.exact))); break;
      case 'testid': current = docOrder(current.flatMap((s) => attrQuery(s, 'data-testid', step.text, true))); break;
      case 'nth': current = [step.index < 0 ? current.at(step.index) : current[step.index]].filter(Boolean); break;
      case 'filter': current = current.filter((el) => {
        const o = step.opts;
        if (o.hasText !== undefined && !textMatches(el.textContent, o.hasText, false)) return false;
        if (o.hasNotText !== undefined && textMatches(el.textContent, o.hasNotText, false)) return false;
        if (o.has && !resolveSteps(o.has._steps, [el]).length) return false;
        if (o.hasNot && resolveSteps(o.hasNot._steps, [el]).length) return false;
        if (o.visible !== undefined && isVisible(el) !== !!o.visible) return false;
        return true;
      }); break;
      case 'or': { const doc = scopes[0].nodeType === 9 ? scopes[0] : scopes[0].ownerDocument; current = docOrder([...current, ...resolveSteps(step.other._steps, [doc])]); break; }
      case 'and': { const doc = scopes[0].nodeType === 9 ? scopes[0] : scopes[0].ownerDocument; const other = new Set(resolveSteps(step.other._steps, [doc])); current = current.filter((e) => other.has(e)); break; }
      default: throw new Error(`unknown locator step ${step.kind}`);
    }
  }
  return current.filter((e) => e.nodeType === 1);
}

// ---------- descriptions, the way Playwright prints locators ----------
const q = (v) => (v instanceof RegExp ? String(v) : `'${String(v).replace(/'/g, "\\'")}'`);
const optsText = (o) => {
  const entries = Object.entries(o ?? {}).filter(([, v]) => v !== undefined);
  return entries.length ? `, { ${entries.map(([k, v]) => `${k}: ${typeof v === 'string' || v instanceof RegExp ? q(v) : String(v)}`).join(', ')} }` : '';
};

export function describeSteps(steps) {
  return steps.map((s, i) => {
    const head = i === 0 ? '' : '.';
    switch (s.kind) {
      case 'css': return `${head}locator(${q(s.selector)})`;
      case 'role': return `${head}getByRole('${s.role}'${optsText(s.opts)})`;
      case 'text': return `${head}getByText(${q(s.text)}${s.exact ? ', { exact: true }' : ''})`;
      case 'label': return `${head}getByLabel(${q(s.text)}${s.exact ? ', { exact: true }' : ''})`;
      case 'placeholder': return `${head}getByPlaceholder(${q(s.text)})`;
      case 'alt': return `${head}getByAltText(${q(s.text)})`;
      case 'title': return `${head}getByTitle(${q(s.text)})`;
      case 'testid': return `${head}getByTestId(${q(s.text)})`;
      case 'nth': return s.index === 0 ? `${head}first()` : s.index === -1 ? `${head}last()` : `${head}nth(${s.index})`;
      case 'filter': {
        const o = s.opts;
        const parts = [];
        if (o.hasText !== undefined) parts.push(`hasText: ${q(o.hasText)}`);
        if (o.hasNotText !== undefined) parts.push(`hasNotText: ${q(o.hasNotText)}`);
        if (o.has) parts.push(`has: ${describeSteps(o.has._steps)}`);
        if (o.hasNot) parts.push(`hasNot: ${describeSteps(o.hasNot._steps)}`);
        if (o.visible !== undefined) parts.push(`visible: ${o.visible}`);
        return `${head}filter({ ${parts.join(', ')} })`;
      }
      case 'or': return `${head}or(${describeSteps(s.other._steps)})`;
      case 'and': return `${head}and(${describeSteps(s.other._steps)})`;
      default: return '';
    }
  }).join('');
}

/** A short HTML-ish preview of an element, for strict-mode and "intercepts pointer events" messages. */
export function preview(el) {
  if (!el) return '<null>';
  const attrs = [...el.attributes].slice(0, 4).map((a) => (a.value ? `${a.name}="${a.value.slice(0, 40)}"` : a.name)).join(' ');
  const text = norm(el.textContent).slice(0, 40);
  return `<${el.localName}${attrs ? ' ' + attrs : ''}>${text}${norm(el.textContent).length > 40 ? '…' : ''}</${el.localName}>`;
}

export { docOrder };
