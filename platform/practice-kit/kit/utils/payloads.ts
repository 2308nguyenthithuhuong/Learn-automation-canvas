import type { SeedPair } from './seed';

/**
 * Message builders. Defaults make a valid, unremarkable order; pass only what the scenario is about.
 * Order numbers follow `${RUN}<index><SO|PO>TST`, so a run's data is unique and easy to spot.
 */
export type SalesOrderSpec = {
  salesOrderNumber: string;
  material: string;
  plant: string;
  quantity: number;
  /** 0 = not confirmed yet: the order sits at "Pending Confirmation". */
  confirmedQuantity: number;
  /** How long ago the order was created; 11+ days unconfirmed raises the overdue alert. */
  createdDaysAgo: number;
  requestedDate: string;
  customer: string;
};

export type PurchaseOrderSpec = { purchaseOrderNumber: string; material: string; plant: string; quantity: number };

export function salesOrder(spec: Partial<SalesOrderSpec> & { salesOrderNumber: string }): Record<string, unknown> {
  return { material: '102099', plant: 'A301', quantity: 150, confirmedQuantity: spec.quantity ?? 150, createdDaysAgo: 1, customer: 'Northwind', ...spec };
}

export function purchaseOrder(spec: Partial<PurchaseOrderSpec> & { purchaseOrderNumber: string }): Record<string, unknown> {
  return { material: '102099', plant: 'A301', quantity: 150, ...spec };
}

export function goodsIssue(purchaseOrderNumber: string): Record<string, unknown> {
  return { purchaseOrderNumber };
}

/** Shorthands for `publishMessages`. */
export const salesOrders = (...messages: Record<string, unknown>[]): SeedPair => ({ topic: 'sales-orders', messages });
export const purchaseOrders = (...messages: Record<string, unknown>[]): SeedPair => ({ topic: 'purchase-orders', messages });
export const goodsIssues = (...messages: Record<string, unknown>[]): SeedPair => ({ topic: 'goods-issues', messages });

/** A random quantity, so two runs never link to each other's orders. */
export const quantity = (): number => 201 + Math.floor(Math.random() * 700);
