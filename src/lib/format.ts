/** スコア表示：整数ならそのまま、そうでなければ小数第1位まで（例: 12.5） */
export function formatScore(v: number): string {
  const r = Math.round(v * 10) / 10;
  return Number.isInteger(r) ? String(r) : r.toFixed(1);
}
