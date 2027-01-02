export interface UiSort {
  key: string;
  direction: "asc" | "desc";
}

/** Sorted copy of the rows. Numbers compare as numbers, text by language rules, and empty values always go last. */
export function sortRows<T extends object>(rows: readonly T[], sort: UiSort | undefined): T[] {
  if (!sort) return [...rows];
  const factor = sort.direction === "asc" ? 1 : -1;
  const read = (row: T) => (row as Record<string, unknown>)[sort.key];
  return [...rows].sort((left, right) => {
    const a = read(left);
    const b = read(right);
    const emptyA = a === undefined || a === null || a === "";
    const emptyB = b === undefined || b === null || b === "";
    if (emptyA || emptyB) return Number(emptyA) - Number(emptyB);
    if (typeof a === "number" && typeof b === "number") return (a - b) * factor;
    return String(a).localeCompare(String(b), undefined, { numeric: true }) * factor;
  });
}
