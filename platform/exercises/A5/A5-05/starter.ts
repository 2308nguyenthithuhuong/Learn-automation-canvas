/** The roles of the app. The value is the label the UI shows. */
export enum Role {
  Super = 'Super Role',
  Viewer = 'Read Only',
  // TODO: Planner, Approver, Logistics (see the table in the lesson)
}

/** The Role whose label is `label` (surrounding spaces ignored). Throws on an unknown label. */
export function roleFromLabel(label: string): Role {
  // TODO: find the label in Object.values(Role); throw new Error(...) naming the label if missing
  return Role.Viewer;
}

/** Only Super and Approver may approve. */
export function canApprove(role: Role): boolean {
  // TODO
  return role === Role.Super;
}
