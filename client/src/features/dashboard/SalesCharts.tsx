import { Link } from 'react-router-dom'
import { ChartCard } from '../../components/charts/ChartCard'
import { ColumnChart, type Column } from '../../components/charts/ColumnChart'
import { ProductDrawing } from '../../components/store/ProductDrawing'
import type { Product } from '../../types/product'
import type { DailySalesReport } from '../../types/report'
import { count, paymentLabel, peso } from '../workspace/format'
import { bestSellers, hourName, paymentSplit, salesByHour } from './insights'

const timeFormatter = new Intl.DateTimeFormat('en-PH', {
  timeZone: 'Asia/Manila',
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
})

export function BusyHours({ report }: { report: DailySalesReport }) {
  const hours = salesByHour(report)
  const busiest = hours.reduce((best, hour) =>
    hour.total > best.total ? hour : best,
  )
  const columns: Column[] = hours.map(({ hour, total, count: sales }) => ({
    key: String(hour),
    tick: hour % 3 === 0 ? hourName(hour) : '',
    label: `${hourName(hour)} to ${hourName(hour + 1)}`,
    value: total,
    shown: peso(total),
    detail: count(sales, 'sale'),
  }))
  return (
    <ChartCard
      title="Sales by the hour"
      note={`Busiest from ${hourName(busiest.hour)} to ${hourName(busiest.hour + 1)}, with ${peso(busiest.total)}`}
      table={{
        head: ['Hour', 'Sales', 'Amount'],
        rows: hours.map((hour) => [
          hourName(hour.hour),
          String(hour.count),
          peso(hour.total),
        ]),
      }}
      className="dash-wide"
    >
      <ColumnChart label="Sales by the hour" columns={columns} />
    </ChartCard>
  )
}

export function BestSellers({
  report,
  products,
}: {
  report: DailySalesReport
  products: Product[]
}) {
  const sellers = bestSellers(report)
  const most = sellers[0]?.quantity ?? 1
  return (
    <ChartCard title="Best sellers" note="By how many were sold today">
      <ol className="ranking">
        {sellers.map((seller) => (
          <li key={seller.productId}>
            <ProductDrawing
              product={
                products.find((product) => product.id === seller.productId) ?? seller
              }
            />
            <div className="min-w-0 flex-1">
              <p className="ranking-label">
                <span className="truncate font-medium">{seller.name}</span>
                <span className="text-ui text-muted-foreground">{peso(seller.total)}</span>
              </p>
              <p className="ranking-bar">
                <span style={{ width: `${(seller.quantity / most) * 100}%` }} />
                <strong>
                  {seller.quantity}
                  <span className="sr-only"> sold</span>
                </strong>
              </p>
            </div>
          </li>
        ))}
      </ol>
    </ChartCard>
  )
}

export function PaymentSplit({ report }: { report: DailySalesReport }) {
  const split = paymentSplit(report)
  const total = split.reduce((sum, part) => sum + part.total, 0)
  return (
    <ChartCard title="How they paid" note="Share of today’s sales">
      <div className="split-bar" aria-hidden="true">
        {split
          .filter((part) => part.total > 0)
          .map((part) => (
            <span
              key={part.method}
              data-method={part.method}
              style={{ flexGrow: part.total }}
            />
          ))}
      </div>
      <ul className="split-list">
        {split.map((part) => (
          <li key={part.method}>
            <span className="swatch" data-method={part.method} aria-hidden="true" />
            <span className="flex-1 font-medium">{paymentLabel(part.method)}</span>
            <span className="text-ui text-muted-foreground">
              {count(part.count, 'sale')}
            </span>
            <span className="split-amount">{peso(part.total)}</span>
            <span className="split-share">
              {total > 0 ? Math.round((part.total / total) * 100) : 0}%
            </span>
          </li>
        ))}
      </ul>
    </ChartCard>
  )
}

export function LatestSales({ report }: { report: DailySalesReport }) {
  const latest = [...report.sales]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 5)
  return (
    <ChartCard title="Latest sales">
      <ul className="latest-sales">
        {latest.map((sale) => {
          const [first, ...others] = sale.items
          return (
            <li key={sale.id}>
              <span className="latest-time">
                {timeFormatter.format(new Date(sale.createdAt))}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">
                  {first && `${first.quantity} × ${first.productName}`}
                </span>
                <span className="block text-caption text-muted-foreground">
                  {others.length > 0 && `and ${count(others.length, 'more product')}, `}
                  {paymentLabel(sale.paymentMethod)}
                </span>
              </span>
              <strong className="tabular-nums">{peso(sale.totalAmount)}</strong>
            </li>
          )
        })}
      </ul>
      <Link to="/reports" className="text-link mt-3">
        See all of today’s sales
      </Link>
    </ChartCard>
  )
}
