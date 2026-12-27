/*
 * The day the scroll story follows. The drawing, the text and the running
 * count all read from here, so they can't disagree.
 */
export const START_STOCK = 6

export const DAY = [
  {
    time: '6:00 AM',
    title: 'The delivery arrives',
    text: 'Record the supplier, how many came in and what they cost. Twelve new bottles join the six already on the shelf.',
    tag: 'Delivery',
    change: 12,
  },
  {
    time: '10:30 AM',
    title: 'Three bottles, paid in cash',
    text: 'TindaTrack checks there’s enough on the shelf, works out the total and gives you a receipt to print. If stock is short, the sale doesn’t go through.',
    tag: 'Sale',
    change: -3,
  },
  {
    time: '3:00 PM',
    title: 'One bottle breaks',
    text: 'Only the owner can correct the stock, and every correction needs a reason. This one says “Broken bottle”.',
    tag: 'Broken',
    change: -1,
  },
  {
    time: '9:00 PM',
    title: 'The count adds up',
    text: 'Six, plus twelve, minus three, minus one. The owner can look back at who recorded each change and when, and see the day’s sales total.',
    tag: 'Left',
    change: 0,
  },
] as const

/** Stock after the first `steps` entries of the day. */
export function stockAfter(steps: number): number {
  return DAY.slice(0, steps).reduce(
    (stock, entry) => stock + entry.change,
    START_STOCK,
  )
}

export function signed(change: number): string {
  return change < 0 ? `−${Math.abs(change)}` : `+${change}`
}

/** The most bottles the shelf holds during the day. */
export const PEAK_STOCK = Math.max(...DAY.map((_, i) => stockAfter(i + 1)))
export const CLOSING_STOCK = stockAfter(DAY.length)
