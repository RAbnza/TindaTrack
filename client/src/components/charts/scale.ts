/** Round gridlines from 0 up to at least `max`, two to four of them. */
export function axisTicks(max: number): number[] {
  if (max <= 0) return [0, 1]
  const rough = max / 3
  const power = 10 ** Math.floor(Math.log10(rough))
  const step = Math.max(
    1,
    [1, 2, 2.5, 5, 10].map((n) => n * power).find((n) => n >= rough) ?? max,
  )
  return Array.from({ length: Math.ceil(max / step) + 1 }, (_, i) => i * step)
}

/** ₱0, ₱2,500, ₱20K: short enough for an axis. */
export function shortPeso(value: number): string {
  return value >= 10_000
    ? `₱${Number((value / 1000).toFixed(1)).toLocaleString('en-PH')}K`
    : `₱${value.toLocaleString('en-PH')}`
}
