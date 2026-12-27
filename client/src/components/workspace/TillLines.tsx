import { useEffect, useRef, type ReactNode } from 'react'
import type { Product } from '../../types/product'
import { AppIcon } from '../AppIcon'
import { ProductDrawing } from '../store/ProductDrawing'
import { Button } from '../ui/Button'
import { QuantityControl } from '../ui/QuantityControl'

/** The picked products. `latest` is the one just tapped, kept in view. */
export function TillLines({
  latest,
  empty,
  clearLabel,
  onClear,
  children,
}: {
  latest: { id: number } | null
  empty: string | false
  clearLabel: string
  onClear: () => void
  children: ReactNode
}) {
  const list = useRef<HTMLUListElement>(null)
  useEffect(() => {
    list.current
      ?.querySelector(`[data-line="${latest?.id}"]`)
      ?.scrollIntoView?.({ block: 'nearest' })
  }, [latest])
  return (
    <div className="till-lines">
      {empty ? (
        <p className="till-empty">{empty}</p>
      ) : (
        <>
          <ul ref={list}>{children}</ul>
          <Button variant="ghost" className="my-2 w-full" onClick={onClear}>
            {clearLabel}
          </Button>
        </>
      )}
    </div>
  )
}

type TillLineProps = {
  id: number
  product: Product | undefined
  detail: string
  total: string
  quantity: number
  max?: number
  problem?: string | null
  onQuantity: (quantity: number) => void
  onRemove: () => void
  children?: ReactNode
}

export function TillLine({
  id,
  product,
  detail,
  total,
  quantity,
  max,
  problem,
  onQuantity,
  onRemove,
  children,
}: TillLineProps) {
  const name = product?.name ?? `Product #${id}`
  return (
    <li className="till-line" data-line={id}>
      <div className="till-line-top">
        {product && <ProductDrawing product={product} />}
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold wrap-break-words">{name}</h3>
          <p className="text-caption text-muted-foreground">{detail}</p>
        </div>
        <p className="till-line-total">{total}</p>
        <button
          type="button"
          className="till-remove"
          aria-label={`Remove ${name}`}
          onClick={onRemove}
        >
          <AppIcon name="close" />
        </button>
      </div>
      <div className="till-line-fields">
        <QuantityControl
          id={`quantity-${id}`}
          label={`${name} quantity`}
          value={quantity}
          max={max}
          onChange={onQuantity}
        />
        {children}
      </div>
      {problem && (
        <p role="alert" className="mt-2 text-ui text-destructive">
          {problem}
        </p>
      )}
    </li>
  )
}
