export type PaginationEntry = number | "gap-start" | "gap-end";

/** Page buttons to show: first, last and the current page with its neighbours. Always the same count, so buttons do not jump. */
export function paginationRange(page: number, pageCount: number): PaginationEntry[] {
  const numbers = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, index) => from + index);
  if (pageCount <= 7) return numbers(1, pageCount);
  if (page <= 4) return [...numbers(1, 5), "gap-end", pageCount];
  if (page >= pageCount - 3) return [1, "gap-start", ...numbers(pageCount - 4, pageCount)];
  return [1, "gap-start", page - 1, page, page + 1, "gap-end", pageCount];
}
