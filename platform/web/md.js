// A small Markdown renderer for lessons: headings, paragraphs, lists, tables, blockquotes,
// fenced code, inline code, bold, italics and links. Everything is HTML-escaped first.
import { highlight } from './hl.js';

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const PLAIN = /^(bash|sh|shell|powershell|ps1|text|txt|console)$/i;

function inline(text) {
  const codes = [];
  let s = esc(text).replace(/`([^`]+)`/g, (_, c) => { codes.push(c); return `\u0000${codes.length - 1}\u0000`; });
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>')
    .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
    .replace(/\[([^\]]+)\]\((#\/[^)\s]+)\)/g, '<a href="$2">$1</a>')
    // "[A]", "[B]", "[C]" at the start of a sentence: which track a command belongs to.
    .replace(/(^|\s)\[([ABC])\](?=\s)/g, '$1<span class="track-dot track-$2" title="Nhóm $2">$2</span>');
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${codes[Number(i)]}</code>`);
}

function codeBlock(info, body) {
  const text = body.join('\n');
  const lang = info.split(/\s+/)[0] || 'ts';
  const html = PLAIN.test(lang) ? esc(text) : highlight(text);
  return `<div class="code-block"><div class="code-block__bar"><span>${esc(lang)}</span><button class="copy" type="button" data-copy aria-label="Chép code">Chép</button></div><pre><code>${html}</code></pre></div>`;
}

export function markdown(source) {
  const lines = source.replace(/\r/g, '').split('\n');
  const out = [];
  for (let i = 0; i < lines.length; ) {
    const line = lines[i];
    if (/^```/.test(line)) {
      const info = line.slice(3).trim();
      const body = [];
      for (i += 1; i < lines.length && !/^```/.test(lines[i]); i += 1) body.push(lines[i]);
      i += 1;
      if (/\btry\b/.test(info)) {
        // An editable, runnable snippet ("Try it yourself"): app.js runs it in the page.
        const rows = Math.min(18, Math.max(3, body.length + 1));
        out.push(`<div class="try-snippet"><div class="try-head"><span class="try-label">Thử ngay</span><span class="try-tip">Sửa code rồi chạy, <kbd>Ctrl</kbd>+<kbd>Enter</kbd></span></div>
          <textarea class="try-code" spellcheck="false" autocapitalize="off" rows="${rows}" aria-label="Code ví dụ, sửa được">${esc(body.join('\n'))}</textarea>
          <div class="try-bar"><button class="btn btn-sm btn-run try-run" type="button">Chạy</button><button class="btn btn-sm btn-ghost-dark try-reset" type="button" data-original="${esc(body.join('\n')).replace(/"/g, '&quot;')}">Khôi phục</button><span class="try-hint">Kết quả của console.log hiện bên dưới.</span></div>
          <pre class="try-out" hidden></pre></div>`);
      } else {
        out.push(codeBlock(info, body));
      }
      continue;
    }
    const heading = /^(#{1,4})\s+(.*)$/.exec(line);
    if (heading) { out.push(`<h${heading[1].length}>${inline(heading[2])}</h${heading[1].length}>`); i += 1; continue; }
    if (/^\|/.test(line)) {
      const rows = [];
      for (; i < lines.length && /^\|/.test(lines[i]); i += 1) rows.push(lines[i]);
      const cells = (r) => r.replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map((c) => inline(c.trim().replace(/\\\|/g, '|')));
      const body = rows.filter((r) => !/^\|\s*:?-{2,}/.test(r));
      out.push('<div class="table-wrap"><table>' + body.map((r, n) => `<tr>${cells(r).map((c) => (n === 0 ? `<th>${c}</th>` : `<td>${c}</td>`)).join('')}</tr>`).join('') + '</table></div>');
      continue;
    }
    if (/^>\s?/.test(line)) {
      const body = [];
      for (; i < lines.length && /^>\s?/.test(lines[i]); i += 1) body.push(lines[i].replace(/^>\s?/, ''));
      out.push(`<blockquote>${inline(body.join(' '))}</blockquote>`);
      continue;
    }
    if (/^\s*([-*]|\d+\.)\s+/.test(line)) {
      const ordered = /^\s*\d+\./.test(line);
      const items = [];
      for (; i < lines.length && /^\s*([-*]|\d+\.)\s+/.test(lines[i]); i += 1) {
        let item = lines[i].replace(/^\s*([-*]|\d+\.)\s+/, '');
        while (i + 1 < lines.length && /^\s{2,}\S/.test(lines[i + 1]) && !/^\s*([-*]|\d+\.)\s+/.test(lines[i + 1])) item += ' ' + lines[++i].trim();
        items.push(`<li>${inline(item)}</li>`);
      }
      out.push(ordered ? `<ol>${items.join('')}</ol>` : `<ul>${items.join('')}</ul>`);
      continue;
    }
    if (!line.trim()) { i += 1; continue; }
    const para = [];
    for (; i < lines.length && lines[i].trim() && !/^(#{1,4}\s|```|\||>|\s*([-*]|\d+\.)\s)/.test(lines[i]); i += 1) para.push(lines[i]);
    out.push(`<p>${inline(para.join(' '))}</p>`);
  }
  return out.join('\n');
}

export { esc };
