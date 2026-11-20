/** Put a backslash before every character that has a special meaning in a regex. Given — do not change. */
export function escapeRegex(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** A regex that matches exactly `title`, with optional whitespace around it. */
export function exactTitle(title: string): RegExp {
  // TODO 1: anchor it (^ ... $), allow \s* on both sides, and escape the title with escapeRegex(title)
  //         remember: inside a template string, write \\s for the regex \s
  return new RegExp(title);
}

/** True for a test order number such as 'RUN7Q1SOTST': run + index + SO|PO|PR|ST + 'TST', nothing else. */
export function isTestOrder(n: string): boolean {
  // TODO 2: anchor this pattern with ^ and $
  return /[A-Z0-9]+\d+(SO|PO|PR|ST)TST/.test(n);
}
