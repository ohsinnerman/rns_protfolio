/** A copy of the list with one entry moved to a new place. */
export function moved<T>(list: T[], from: number, to: number): T[] {
  const next = [...list], [entry] = next.splice(from, 1);
  next.splice(Math.min(Math.max(to, 0), next.length), 0, entry!);
  return next;
}
