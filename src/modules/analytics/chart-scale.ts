/** The top of the value axis: 1, 2 or 5 times a power of ten, so that half of it reads well too. */
export function axisTop(highest: number): number {
  if (highest <= 2) return 2;
  const power = 10 ** Math.floor(Math.log10(highest));
  return [1, 2, 4, 5, 10].map((step) => step * power).find((top) => top >= highest && Number.isInteger(top / 2)) ?? 10 * power;
}
