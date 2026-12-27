import { ProductDrawing } from '../../components/store/ProductDrawing'
import { Badge, Button } from '../../components/ui'
import type { Product } from '../../types/product'

type ProductCardProps = {
  product: Product
  selected?: boolean
  onSelect?: () => void
}

const pesoFormatter = new Intl.NumberFormat('en-PH', {
  style: 'currency',
  currency: 'PHP',
})

/** One product on its own bit of shelf, priced at the edge. */
export function ProductCard({
  product,
  selected = false,
  onSelect,
}: ProductCardProps) {
  const outOfStock = product.currentStock <= 0

  return (
    <article className="inventory-item" data-selected={selected}>
      <div className="item-shelf">
        <ProductDrawing product={product} />
        <p
          className={[
            'item-stock',
            outOfStock
              ? 'text-destructive'
              : product.lowStock
                ? 'text-warning'
                : '',
          ].join(' ')}
        >
          <span className="sign">{product.currentStock}</span> in stock
        </p>
      </div>
      <p className="item-price sign">
        <span className="sr-only">Price </span>
        {pesoFormatter.format(Number(product.sellingPrice))}
      </p>

      <div className="flex flex-1 flex-col p-4 pt-3">
        <div className="flex items-start justify-between gap-2">
          <h2 className="min-w-0 text-base font-semibold wrap-break-words">
            {product.name}
          </h2>
          {product.lowStock && (
            <Badge
              variant={outOfStock ? 'danger' : 'warning'}
              className="shrink-0"
            >
              {outOfStock ? 'Out of stock' : 'Low stock'}
            </Badge>
          )}
        </div>
        <p className="mt-0.5 text-caption wrap-break-words text-muted-foreground">
          {product.sku}
          {product.category && ` · ${product.category}`}
        </p>

        {onSelect && (
          <div className="mt-auto pt-4">
            <Button
              variant="secondary"
              onClick={onSelect}
              aria-label={'View stock details for ' + product.name}
              aria-pressed={selected}
              className="w-full"
            >
              View stock details
            </Button>
          </div>
        )}
      </div>
    </article>
  )
}
