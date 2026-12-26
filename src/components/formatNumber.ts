/** 1.5 → "1,5"; with `decimals`: 1.5 → "1,50" */
export function formatNumber(value: number, decimals?: number): string {
  return value.toLocaleString('hu-HU', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals ?? 10,
  });
}
