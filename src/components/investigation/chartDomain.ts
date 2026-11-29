export function chartDomain(values: number[]): [number, number] {
  const finiteValues = values.filter(Number.isFinite);
  if (finiteValues.length === 0) return [0, 1];

  const min = Math.min(...finiteValues);
  const max = Math.max(...finiteValues);
  const padding = min === max ? Math.abs(min) * 0.05 || 1 : (max - min) * 0.05;
  return [min - padding, max + padding];
}
