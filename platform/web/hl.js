// A small TypeScript highlighter for the editor overlay, lesson code blocks and "Try it" snippets.
// It only colours tokens; it never changes the text, so the overlay always lines up with the textarea.

const KEYWORDS = new Set(('const let var function return if else for while do of in await async import from export default new try catch finally throw ' +
  'type interface extends implements class as typeof instanceof void enum readonly public private protected static break continue switch case ' +
  'keyof satisfies this super yield declare namespace abstract get set').split(' '));
const LITERALS = new Set(['true', 'false', 'null', 'undefined', 'NaN', 'Infinity']);

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const TOKEN = /(\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$))|(`(?:\\[\s\S]|[^`\\])*`?|'(?:\\.|[^'\\\n])*'?|"(?:\\.|[^"\\\n])*"?)|(\b\d[\d_]*(?:\.\d+)?\b)|([A-Za-z_$][\w$]*)/g;

export function highlight(source) {
  let out = '';
  let last = 0;
  for (const m of source.matchAll(TOKEN)) {
    out += esc(source.slice(last, m.index));
    last = m.index + m[0].length;
    const [text, comment, string, number, word] = m;
    if (comment) out += `<span class="t-c">${esc(text)}</span>`;
    else if (string) out += `<span class="t-s">${esc(text)}</span>`;
    else if (number) out += `<span class="t-n">${text}</span>`;
    else if (word) {
      const next = source.slice(last).match(/^\s*(\(|<[\w\s,[\]|]*>\s*\()/);
      const prev = source[m.index - 1];
      if (KEYWORDS.has(word)) out += `<span class="t-k">${word}</span>`;
      else if (LITERALS.has(word)) out += `<span class="t-n">${word}</span>`;
      else if (next) out += `<span class="t-f">${word}</span>`;
      else if (/^[A-Z]/.test(word)) out += `<span class="t-t">${word}</span>`;
      else if (prev === '.') out += `<span class="t-p">${word}</span>`;
      else out += word;
    }
  }
  return out + esc(source.slice(last));
}

/** Put a highlighted copy of a textarea's text behind it. The textarea stays the real input. */
export function attachHighlighter(area) {
  if (!area || area.dataset.hl) return;
  area.dataset.hl = '1';
  const wrap = document.createElement('div');
  wrap.className = 'hl-wrap';
  const pre = document.createElement('pre');
  pre.className = 'hl-layer';
  pre.setAttribute('aria-hidden', 'true');
  const code = document.createElement('code');
  pre.append(code);
  area.parentNode.insertBefore(wrap, area);
  wrap.append(pre, area);
  const paint = () => {
    // A trailing newline needs a character after it, or the last empty line has no height.
    code.innerHTML = highlight(area.value) + (area.value.endsWith('\n') ? ' ' : '');
    sync();
  };
  const sync = () => { pre.scrollTop = area.scrollTop; pre.scrollLeft = area.scrollLeft; };
  area.addEventListener('input', paint);
  area.addEventListener('scroll', sync);
  area.__paint = paint;
  paint();
}
