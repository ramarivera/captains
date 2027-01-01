// The destination of a handoff owns the conversation. Titles aren't identities.
type Row = {
  readonly environmentId: string;
  readonly id: string;
  readonly handoff?: {
    readonly state: string;
    readonly environmentId?: string;
    readonly threadId?: string;
  } | null;
  readonly archivedAt?: string | null;
  readonly deletedAt?: string | null;
};
function key(host: string, thread: string) {
  return JSON.stringify([host, thread]);
}
export function displayed<T extends Row>(rows: readonly T[]): readonly T[] {
  const unique = new Map<string, T>();
  for (const row of rows) {
    const id = key(row.environmentId, row.id);
    if (!unique.has(id)) unique.set(id, row);
  }
  const visible = new Map(unique);
  for (const [id, row] of unique) {
    const move = row.handoff;
    if (move?.state !== "departed" || !move.environmentId || !move.threadId)
      continue;
    const to = key(move.environmentId, move.threadId);
    const destination = unique.get(to);
    if (
      to !== id &&
      destination &&
      !destination.archivedAt &&
      !destination.deletedAt
    )
      visible.delete(id);
  }
  return visible.size === rows.length ? rows : [...visible.values()];
}
