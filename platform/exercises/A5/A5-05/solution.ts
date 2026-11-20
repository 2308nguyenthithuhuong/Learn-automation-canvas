/** The roles of the app. The value is the label the UI shows. */
export enum Role {
  Super = 'Super Role',
  Planner = 'Supply Planner',
  Approver = 'Order Approver',
  Logistics = 'Logistics Manager',
  Viewer = 'Read Only',
}

/** The Role whose label is `label` (surrounding spaces ignored). Throws on an unknown label. */
export function roleFromLabel(label: string): Role {
  const role = Object.values(Role).find((r) => r === label.trim());
  if (!role) throw new Error(`Unknown role label: "${label}"`);
  return role;
}

/** Only Super and Approver may approve. */
export function canApprove(role: Role): boolean {
  return role === Role.Super || role === Role.Approver;
}
