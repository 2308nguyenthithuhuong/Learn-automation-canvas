export interface OrderLine {
  id: string;
  material: string;
  quantity: number;
  /** Not set until the supplier has confirmed anything. */
  confirmed?: number;
}

/** What is still open on a line. No confirmation yet counts as 0 confirmed. */
export function openQuantity(line: OrderLine): number {
  return line.quantity - (line.confirmed ?? 0);
}

/** 'L-1 / MAT-100' */
export function lineLabel(line: OrderLine): string {
  return `${line.id} / ${line.material}`;
}

/** The open quantity of all lines together. */
export function totalOpen(lines: OrderLine[]): number {
  let total: number = 0;
  for (const line of lines) total += openQuantity(line);
  return total;
}

function padNumber(value: string, width: number): string {
  return value.padStart(width, '0');
}

/** 'Report for 0004 lines' */
export function reportHeader(count: number): string {
  return `Report for ${padNumber(String(count), 4)} lines`;
}

/** One 'label: open quantity' entry per line. */
export function reportLines(lines: OrderLine[]): string[] {
  return lines.map((line) => `${lineLabel(line)}: ${openQuantity(line)}`);
}

/** Only the lines of that material. */
export function linesOfMaterial(lines: OrderLine[], material: string): OrderLine[] {
  return lines.filter((line) => line.material === material);
}
