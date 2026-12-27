import { Link } from 'react-router-dom'
import { ChartCard } from '../../components/charts/ChartCard'
import { ProductDrawing } from '../../components/store/ProductDrawing'
import type { DashboardLowStockProduct } from '../../types/dashboard'
import type { Product } from '../../types/product'
import { count } from '../workspace/format'
import { stockByCategory } from './insights'

const ROWS = 5

/** How full the shelves are, and what to order next. */
export function StockCheck({
  low,
  lowCount,
  outCount,
  total,
}: {
  /** Emptiest first. May be shorter than `lowCount`. */
  low: Array<DashboardLowStockProduct & { category?: string | null }>
  /** Everything at or under its warning level, sold out included. */
  lowCount: number
  outCount: number
  total: number
}) {
  const parts = [
    { key: 'fine', label: 'Enough', value: total - lowCount },
    { key: 'low', label: 'Low', value: lowCount - outCount },
    { key: 'out', label: 'None left', value: outCount },
  ]
  return (
    <ChartCard
      title="Stock check"
      note={
        lowCount === 0
          ? 'Every product has enough on the shelf'
          : `${lowCount} of ${count(total, 'product')} ${lowCount === 1 ? 'needs' : 'need'} restocking`
      }
      className="dash-wide"
    >
      <div className="stock-split" aria-hidden="true">
        {parts
          .filter((part) => part.value > 0)
          .map((part) => (
            <span
              key={part.key}
              data-level={part.key}
              style={{ flexGrow: part.value }}
            />
          ))}
      </div>
      <ul className="stock-legend">
        {parts.map((part) => (
          <li key={part.key}>
            <span className="swatch" data-level={part.key} aria-hidden="true" />
            {part.label} <strong>{part.value}</strong>
          </li>
        ))}
      </ul>
      {low.length > 0 && (
        <>
          <ul className="restock-list" aria-label="Needs restocking">
            {low.slice(0, ROWS).map((product) => {
              const out = product.currentStock <= 0
              const share = product.currentStock / Math.max(1, product.reorderLevel)
              return (
                <li key={product.id}>
                  <ProductDrawing product={product} />
                  <div className="min-w-0 flex-1">
                    <p className="ranking-label">
                      <span className="truncate font-medium">{product.name}</span>
                      <span
                        className={`text-ui ${out ? 'text-destructive' : 'text-warning'}`}
                      >
                        {out ? 'None left' : `${product.currentStock} left`}
                      </span>
                    </p>
                    <p className="level" data-level={out ? 'out' : 'low'}>
                      <span style={{ width: `${Math.min(1, share) * 100}%` }} />
                    </p>
                    <p className="text-caption text-muted-foreground">
                      Warns at {product.reorderLevel}
                    </p>
                  </div>
                  <Link
                    to={`/receiving?products=${product.id}`}
                    aria-label={`Receive ${product.name}`}
                    className="item-action"
                  >
                    Receive
                  </Link>
                </li>
              )
            })}
          </ul>
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link
              to={`/receiving?products=${low.map((product) => product.id).join(',')}`}
              className="action-primary"
            >
              {low.length === 1
                ? 'Start a delivery with it'
                : `Start a delivery with all ${low.length}`}
            </Link>
            {lowCount > ROWS && (
              <Link to="/products?show=low" className="text-link">
                See all {lowCount}
              </Link>
            )}
          </div>
        </>
      )}
    </ChartCard>
  )
}

export function StockByCategory({ products }: { products: Product[] }) {
  const categories = stockByCategory(products)
  const most = Math.max(1, categories[0]?.pieces ?? 1)
  return (
    <ChartCard title="On the shelf" note="Pieces in stock, by category">
      <ul className="ranking">
        {categories.map((category) => (
          <li key={category.name}>
            <div className="min-w-0 flex-1">
              <p className="ranking-label">
                <span className="truncate font-medium">{category.name}</span>
                <span className="text-ui text-muted-foreground">
                  {count(category.products, 'product')}
                </span>
              </p>
              <p className="ranking-bar">
                <span style={{ width: `${(category.pieces / most) * 100}%` }} />
                <strong>
                  {category.pieces.toLocaleString('en-PH')}
                  <span className="sr-only"> pieces</span>
                </strong>
              </p>
            </div>
          </li>
        ))}
      </ul>
    </ChartCard>
  )
}
