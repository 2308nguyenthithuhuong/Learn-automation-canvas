export type Order = {
  number: string;
  owner?: { name?: string };
  quantity?: number | null;
};

/** The total after 'out of' in 'Showing 1 to 25 out of 132' → 132; 0 when there is none. */
export function totalRowCount(info: string | undefined): number {
  // TODO 1: Number(/out of (\d+)/.exec(info ?? '')?.[1] ?? 0)
  return Number(info);
}

/** The owner's name, or 'Unassigned' when there is no owner or no name. '' is a name. */
export function ownerName(order: Order): string {
  // TODO 2: order.owner?.name ?? 'Unassigned'
  return order.owner!.name!;
}

/** The quantity, or 1 when it is null or missing. 0 stays 0. */
export function quantityOf(order: Order): number {
  // TODO 3: use ?? (not ||) so that 0 is kept
  return order.quantity!;
}
