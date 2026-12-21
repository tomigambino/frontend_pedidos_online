/** Intercambia un elemento con su vecino. En los extremos devuelve la lista igual. */
export function moveItem<T extends { id: string }>(items: T[], id: string, step: -1 | 1): T[] {
  const from = items.findIndex((item) => item.id === id);
  const to = from + step;
  if (from === -1 || to < 0 || to >= items.length) return items;
  const next = [...items];
  [next[from], next[to]] = [next[to], next[from]];
  return next;
}
