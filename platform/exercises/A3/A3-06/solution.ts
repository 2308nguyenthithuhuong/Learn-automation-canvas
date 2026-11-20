export type Order = {
  number: string;
  owner?: { name?: string };
  quantity?: number | null;
};

/** The total after 'out of' in 'Showing 1 to 25 out of 132' → 132; 0 when there is none. */
export function totalRowCount(info: string | undefined): number {
  return Number(/out of (\d+)/.exec(info ?? '')?.[1] ?? 0);
}

/** The owner's name, or 'Unassigned' when there is no owner or no name. '' is a name. */
export function ownerName(order: Order): string {
  return order.owner?.name ?? 'Unassigned';
}

/** The quantity, or 1 when it is null or missing. 0 stays 0. */
export function quantityOf(order: Order): number {
  return order.quantity ?? 1;
}
