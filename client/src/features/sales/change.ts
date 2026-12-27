/** Change to give, negative when it isn't enough, or null for no amount. */
export function changeFrom(received: string, total: number): number | null {
  const amount = Number(received.replace(/[₱,\s]/g, ''))
  if (!received.trim() || !Number.isFinite(amount) || amount < 0) return null
  return Math.round((amount - total) * 100) / 100
}

/** The three smallest amounts a customer is likely to hand over in notes. */
export function handyAmounts(total: number): number[] {
  const amounts = [50, 100, 500, 1000].map((note) => Math.ceil(total / note) * note)
  if (total <= 20) amounts.push(20)
  return [...new Set(amounts)].sort((a, b) => a - b).slice(0, 3)
}
