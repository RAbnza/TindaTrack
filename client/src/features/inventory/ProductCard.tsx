import { Link } from 'react-router-dom'
import { ProductDrawing } from '../../components/store/ProductDrawing'
import { Badge, Button } from '../../components/ui'
import type { Product } from '../../types/product'
import { peso } from '../workspace/format'

type ProductCardProps = {
  product: Product
  /** Given to owners only. Staff can look and receive, not change. */
  onEdit?: () => void
}

/** One product on its own bit of shelf, with everything you can do to it. */
export function ProductCard({ product, onEdit }: ProductCardProps) {
  const { id, name, sku, category, currentStock, reorderLevel, active } = product
  const outOfStock = currentStock <= 0
  return (
    <article className="inventory-item" aria-label={name}>
      <div className="item-shelf">
        <ProductDrawing product={product} />
        <p
          className={[
            'item-stock',
            outOfStock ? 'text-destructive' : product.lowStock ? 'text-warning' : '',
          ].join(' ')}
        >
          <span className="sign">{currentStock}</span> in stock
        </p>
      </div>
      <p className="item-price sign">
        <span className="sr-only">Price </span>
        {peso(product.sellingPrice)}
      </p>
      <div className="flex flex-1 flex-col p-4 pt-3">
        <div className="flex items-start justify-between gap-2">
          <h2 className="min-w-0 text-base font-semibold wrap-break-words">{name}</h2>
          {!active ? (
            <Badge className="shrink-0">Not for sale</Badge>
          ) : (
            product.lowStock && (
              <Badge
                variant={outOfStock ? 'danger' : 'warning'}
                className="shrink-0"
              >
                {outOfStock ? 'Out of stock' : 'Low stock'}
              </Badge>
            )
          )}
        </div>
        <p className="mt-0.5 text-caption wrap-break-words text-muted-foreground">
          {sku}
          {category && ` · ${category}`} · warns at {reorderLevel}
        </p>
        <div className="item-actions">
          {active && (
            <Link
              to={`/receiving?products=${id}`}
              aria-label={`Receive ${name}`}
              className="item-action"
            >
              Receive
            </Link>
          )}
          {active && onEdit && (
            <Link
              to={`/adjustments?products=${id}`}
              aria-label={`Correct ${name}`}
              className="item-action"
            >
              Correct
            </Link>
          )}
          {onEdit && (
            <Button
              variant="secondary"
              aria-label={`Edit ${name}`}
              className="item-action"
              onClick={onEdit}
            >
              Edit
            </Button>
          )}
        </div>
      </div>
    </article>
  )
}
