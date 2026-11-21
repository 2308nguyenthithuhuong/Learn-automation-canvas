import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from './paths.ts';

/**
 * The syntax handbook: one Markdown card per concept (`syntax/cards/<id>.md`, with a small
 * front-matter header) and maps from an exercise's command names to card ids
 * (`syntax/map.<A|B|C>.json`). Every exercise shows the cards of the commands it uses.
 */
export type SyntaxCard = { id: string; title: string; cat: string; summary: string; related: string[]; md: string };

const DIR = path.join(ROOT, 'syntax');
let cache: { cards: Map<string, SyntaxCard>; map: Record<string, string[]> } | undefined;

function parse(file: string): SyntaxCard | undefined {
  const text = fs.readFileSync(file, 'utf-8').replace(/\r/g, '');
  const m = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(text);
  if (!m) return undefined;
  const head: Record<string, string> = {};
  for (const line of m[1].split('\n')) {
    const i = line.indexOf(':');
    if (i > 0) head[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  const id = head.id || path.basename(file, '.md');
  return { id, title: head.title ?? id, cat: head.cat ?? '', summary: head.summary ?? '', related: (head.related ?? '').split(',').map((s) => s.trim()).filter(Boolean), md: m[2].trim() };
}

export function syntax(): { cards: Map<string, SyntaxCard>; map: Record<string, string[]> } {
  if (cache) return cache;
  const cards = new Map<string, SyntaxCard>();
  const cardDir = path.join(DIR, 'cards');
  if (fs.existsSync(cardDir)) {
    for (const f of fs.readdirSync(cardDir).filter((f) => f.endsWith('.md')).sort()) {
      const card = parse(path.join(cardDir, f));
      if (card) cards.set(card.id, card);
    }
  }
  const map: Record<string, string[]> = {};
  if (fs.existsSync(DIR)) {
    for (const f of fs.readdirSync(DIR).filter((f) => /^map\..*\.json$/.test(f)).sort()) {
      Object.assign(map, JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf-8')) as Record<string, string[]>);
    }
  }
  cache = { cards, map };
  return cache;
}

/** The cards for an exercise's commands, in command order, without duplicates. */
export function cardsFor(commands: { name: string; cat: string }[]): SyntaxCard[] {
  const { cards, map } = syntax();
  const ids: string[] = [];
  for (const c of commands) for (const id of map[`${c.cat}|${c.name}`] ?? map[c.name] ?? []) if (!ids.includes(id)) ids.push(id);
  return ids.map((id) => cards.get(id)).filter((c): c is SyntaxCard => !!c);
}

export function syntaxIndex(): Omit<SyntaxCard, 'md'>[] {
  return [...syntax().cards.values()].map(({ md, ...rest }) => rest).sort((a, b) => a.cat.localeCompare(b.cat) || a.title.localeCompare(b.title));
}
