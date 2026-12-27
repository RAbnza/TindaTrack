import { useState } from 'react'
import { ProductDrawing } from '../../components/store/ProductDrawing'
import {
  Button,
  EmptyState,
  ErrorState,
  LoadingState,
} from '../../components/ui'
import type { Product } from '../../types/product'
import { peso } from '../workspace/format'
import { ProductFilters } from './ProductFilters'
import { useProductFilter } from './useProductFilter'
import type { ProductsState } from './useProducts'

const STEP = 60

type ProductPickerProps = ProductsState & {
  /** What a tap does: sell one, add one to a delivery, or choose it. */
  mode: 'sale' | 'delivery' | 'choose'
  /** How many of each product are already picked, by product id. */
  picked: Map<number, number>
  disabled?: boolean
  onPick: (product: Product) => void
}

/** The shelf of products to tap. */
export function ProductPicker({
  products,
  isLoading,
  error,
  reload,
  mode,
  picked,
  disabled = false,
  onPick,
}: ProductPickerProps) {
  const [shown, setShown] = useState(STEP)
  const filter = useProductFilter(products, { low: mode === 'delivery' })
  // Nothing left to sell goes to the end of the shelf.
  const tiles =
    mode === 'sale'
      ? [...filter.matches].sort(
          (a, b) => Number(a.currentStock <= 0) - Number(b.currentStock <= 0),
        )
      : filter.matches

  if (products.length === 0) {
    if (isLoading) return <LoadingState label="Loading products..." />
    if (error)
      return (
        <ErrorState
          title="Unable to load products"
          message={error}
          onRetry={() => void reload()}
        />
      )
  }

  return (
    <section aria-label="Products">
      <ProductFilters filter={filter} />
      {tiles.length === 0 ? (
        <EmptyState
          title="No products found"
          description="Try another name, code or category."
        />
      ) : (
        <div className="tiles">
          {tiles.slice(0, shown).map((product) => (
            <Tile
              key={product.id}
              product={product}
              mode={mode}
              picked={picked.get(product.id) ?? 0}
              disabled={disabled}
              onPick={() => onPick(product)}
            />
          ))}
        </div>
      )}
      {tiles.length > shown && (
        <Button
          variant="secondary"
          className="mt-4 w-full"
          onClick={() => setShown(shown + STEP)}
        >
          Show more products
        </Button>
      )}
    </section>
  )
}

function Tile({
  product,
  mode,
  picked,
  disabled,
  onPick,
}: {
  product: Product
  mode: ProductPickerProps['mode']
  picked: number
  disabled: boolean
  onPick: () => void
}) {
  const stock = product.currentStock
  const soldOut = mode === 'sale' && stock <= 0
  // Not `disabled`, so the tile keeps the keyboard's place when it runs out.
  const allPicked = mode === 'sale' && !soldOut && picked >= stock
  const price = peso(product.sellingPrice)
  const left =
    stock <= 0 ? 'None left' : allPicked ? `All ${stock} added` : `${stock} left`
  return (
    <button
      type="button"
      className="tile"
      aria-label={[
        `${mode === 'choose' ? 'Choose' : 'Add'} ${product.name}`,
        mode === 'sale' && price,
        left,
        mode !== 'choose' && picked > 0 && `${picked} picked`,
      ]
        .filter(Boolean)
        .join(', ')}
      disabled={disabled || soldOut}
      aria-disabled={allPicked || undefined}
      aria-pressed={mode === 'choose' ? picked > 0 : undefined}
      data-picked={picked > 0}
      onClick={() => {
        if (!allPicked) onPick()
      }}
    >
      <span className="tile-shelf">
        <ProductDrawing product={product} />
      </span>
      <span className="tile-name">{product.name}</span>
      {mode === 'sale' && (
        <span className="tile-price sign">{price}</span>
      )}
      <span
        className={[
          'tile-stock',
          stock <= 0 ? 'text-destructive' : product.lowStock ? 'text-warning' : '',
        ].join(' ')}
      >
        {left}
      </span>
      {picked > 0 && mode !== 'choose' && (
        <span key={picked} className="tile-count sign">
          ×{picked}
        </span>
      )}
    </button>
  )
}
