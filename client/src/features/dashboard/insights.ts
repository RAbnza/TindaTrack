import type { Product } from '../../types/product'
import type { DailySalesReport } from '../../types/report'
import type { PaymentMethod } from '../../types/sale'

export type DayTotal = { date: string; total: number; count: number }

/** The `n` days before a yyyy-mm-dd date, oldest first. */
export function daysBefore(date: string, n: number): string[] {
  const start = Date.parse(`${date}T00:00:00Z`)
  return Array.from({ length: n }, (_, i) =>
    new Date(start - (n - i) * 86_400_000).toISOString().slice(0, 10),
  )
}

export function dayName(date: string, style: 'short' | 'long'): string {
  return new Intl.DateTimeFormat('en-PH', {
    timeZone: 'UTC',
    weekday: style,
    ...(style === 'long' && { month: 'long', day: 'numeric' }),
  }).format(new Date(`${date}T00:00:00Z`))
}

export function hourName(hour: number): string {
  return `${hour % 12 || 12} ${hour % 24 < 12 ? 'AM' : 'PM'}`
}

const manilaHour = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Manila',
  hour: '2-digit',
  hourCycle: 'h23',
})

/** Sales for each hour of the day, from 6 AM to 6 PM or wider if needed. */
export function salesByHour({ sales }: DailySalesReport) {
  const hours = sales.map((sale) =>
    Number(manilaHour.format(new Date(sale.createdAt))),
  )
  const first = Math.min(6, ...hours)
  const last = Math.max(18, ...hours)
  return Array.from({ length: last - first + 1 }, (_, i) => {
    const hour = first + i
    const inHour = sales.filter((_, index) => hours[index] === hour)
    return {
      hour,
      count: inHour.length,
      total: inHour.reduce((sum, sale) => sum + Number(sale.totalAmount), 0),
    }
  })
}

/** What sold the most pieces, best first. */
export function bestSellers({ sales }: DailySalesReport, limit = 5) {
  const products = new Map<
    number,
    { productId: number; name: string; quantity: number; total: number }
  >()
  for (const item of sales.flatMap((sale) => sale.items)) {
    const entry = products.get(item.productId) ?? {
      productId: item.productId,
      name: item.productName,
      quantity: 0,
      total: 0,
    }
    entry.quantity += item.quantity
    entry.total += Number(item.lineTotal)
    products.set(item.productId, entry)
  }
  return [...products.values()]
    .sort((a, b) => b.quantity - a.quantity || b.total - a.total)
    .slice(0, limit)
}

export const piecesSold = ({ sales }: DailySalesReport) =>
  sales
    .flatMap((sale) => sale.items)
    .reduce((sum, item) => sum + item.quantity, 0)

/** Always the same three, in the same order, so colours never move. */
export function paymentSplit({ sales }: DailySalesReport) {
  const methods: PaymentMethod[] = ['CASH', 'GCASH', 'MAYA']
  return methods.map((method) => {
    const paid = sales.filter((sale) => sale.paymentMethod === method)
    return {
      method,
      count: paid.length,
      total: paid.reduce((sum, sale) => sum + Number(sale.totalAmount), 0),
    }
  })
}

/** Products to restock, the emptiest shelf first. */
export function needsRestocking(products: Product[]) {
  const level = ({ currentStock, reorderLevel }: Product) =>
    currentStock / Math.max(1, reorderLevel)
  return products
    .filter((product) => product.active && product.lowStock)
    .sort((a, b) => level(a) - level(b) || a.name.localeCompare(b.name))
}

/** Pieces on the shelf per category, fullest first. */
export function stockByCategory(products: Product[], limit = 7) {
  const totals = new Map<string, { name: string; pieces: number; products: number }>()
  for (const product of products.filter((item) => item.active)) {
    const name = product.category?.trim() || 'Other'
    const entry = totals.get(name.toLowerCase()) ?? { name, pieces: 0, products: 0 }
    entry.pieces += product.currentStock
    entry.products += 1
    totals.set(name.toLowerCase(), entry)
  }
  return [...totals.values()]
    .sort((a, b) => b.pieces - a.pieces)
    .slice(0, limit)
}
