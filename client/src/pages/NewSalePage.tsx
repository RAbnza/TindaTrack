import { useState } from 'react'
import { ApiError } from '../api/api'
import { createSale } from '../api/sales.api'
import { AppIcon } from '../components/AppIcon'
import { Button, PageHeader } from '../components/ui'
import { TillLine, TillLines } from '../components/workspace/TillLines'
import { Workbench } from '../components/workspace/Workbench'
import { ProductPicker } from '../features/inventory/ProductPicker'
import type { ProductsState } from '../features/inventory/useProducts'
import { changeFrom } from '../features/sales/change'
import { ChangeCalculator } from '../features/sales/ChangeCalculator'
import { SaleReceipt } from '../features/sales/SaleReceipt'
import { useDraft } from '../features/workspace/draft'
import { count, paymentLabel, peso } from '../features/workspace/format'
import type { Product } from '../types/product'
import type { CreatedSale, PaymentMethod } from '../types/sale'

type SaleDraft = {
  items: Array<{ productId: number; quantity: number }>
  paymentMethod: PaymentMethod | null
}

const emptySale: SaleDraft = { items: [], paymentMethod: null }
const paymentMethods: PaymentMethod[] = ['CASH', 'GCASH', 'MAYA']

function lineProblem(product: Product | undefined, quantity: number) {
  if (!product?.active) return 'This is no longer for sale. Remove it to go on.'
  if (product.currentStock <= 0) return 'None left. Remove it to go on.'
  if (!Number.isInteger(quantity) || quantity < 1)
    return 'Type how many, as a whole number.'
  if (quantity > product.currentStock)
    return `Only ${product.currentStock} left.`
  return null
}

export function NewSalePage(state: ProductsState) {
  const { products, isLoading, error: productsError, reload } = state
  const [sale, setSale] = useDraft('sale', emptySale)
  const [received, setReceived] = useState('')
  const [latest, setLatest] = useState<{ id: number } | null>(null)
  const [tillOpen, setTillOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [completed, setCompleted] = useState<{
    sale: CreatedSale
    change: number | null
  } | null>(null)

  const productsById = new Map(products.map((product) => [product.id, product]))
  const lines = sale.items.map((item) => {
    const product = productsById.get(item.productId)
    return {
      ...item,
      product,
      price: Number(product?.sellingPrice ?? 0),
      // A kept sale appears before its products have loaded.
      problem:
        products.length === 0 ? null : lineProblem(product, item.quantity),
    }
  })
  const total = lines.reduce((sum, line) => sum + line.price * line.quantity, 0)
  const pieces = lines.reduce((sum, line) => sum + line.quantity, 0)

  function changeItems(change: (items: SaleDraft['items']) => SaleDraft['items']) {
    setSale((current) => ({ ...current, items: change(current.items) }))
    setError(null)
  }

  function addOne({ id }: Product) {
    changeItems((items) =>
      items.some((item) => item.productId === id)
        ? items.map((item) =>
            item.productId === id
              ? { ...item, quantity: item.quantity + 1 }
              : item,
          )
        : [...items, { productId: id, quantity: 1 }],
    )
    setLatest({ id })
  }

  async function recordSale() {
    if (isSaving) return
    const wrong = lines.find((line) => line.problem)
    if (wrong) {
      setError('Fix the item marked in red first.')
      document.getElementById(`quantity-${wrong.productId}`)?.focus()
      return
    }
    if (!sale.paymentMethod) {
      setError('Choose how the customer is paying.')
      return
    }
    setError(null)
    setIsSaving(true)
    try {
      const recorded = await createSale({
        paymentMethod: sale.paymentMethod,
        items: sale.items.map(({ productId, quantity }) => ({
          productId,
          quantity,
        })),
      })
      setCompleted({
        sale: recorded,
        change:
          recorded.paymentMethod === 'CASH'
            ? changeFrom(received, Number(recorded.totalAmount))
            : null,
      })
      setSale(emptySale)
      setReceived('')
      setTillOpen(false)
      await reload()
    } catch (cause) {
      setError(
        cause instanceof ApiError
          ? cause.message
          : 'The sale wasn’t recorded. Check your connection and try again.',
      )
      // Usually someone else sold the last ones: show what is left now.
      if (cause instanceof ApiError && cause.status === 400) await reload()
    } finally {
      setIsSaving(false)
    }
  }

  const panel = (
    <fieldset className="till-panel" disabled={isSaving}>
      <TillLines
        latest={latest}
        clearLabel="Clear this sale"
        onClear={() => {
          setSale(emptySale)
          setReceived('')
          setError(null)
        }}
        empty={lines.length === 0 && 'Tap a product to add it here.'}
      >
        {lines.map(({ productId, product, quantity, price, problem }) => (
          <TillLine
            key={productId}
            id={productId}
            product={product}
            detail={`${peso(price)} each`}
            total={peso(price * quantity)}
            quantity={quantity}
            max={product?.currentStock}
            problem={problem}
            onQuantity={(next) =>
              changeItems((items) =>
                items.map((item) =>
                  item.productId === productId
                    ? { ...item, quantity: next }
                    : item,
                ),
              )
            }
            onRemove={() =>
              changeItems((items) =>
                items.filter((item) => item.productId !== productId),
              )
            }
          />
        ))}
      </TillLines>
      <div className="till-foot">
        <p className="till-total" role="status">
          <span>Total, {count(pieces, 'item')}</span>
          <strong className="sign">{peso(total)}</strong>
        </p>
        <fieldset className="min-w-0">
          <legend className="sr-only">How are they paying?</legend>
          <div className="grid grid-cols-3 gap-2">
            {paymentMethods.map((method) => (
              <Button
                key={method}
                variant={sale.paymentMethod === method ? 'primary' : 'secondary'}
                aria-pressed={sale.paymentMethod === method}
                className="min-w-0 px-2"
                onClick={() => {
                  setSale((current) => ({ ...current, paymentMethod: method }))
                  setError(null)
                }}
              >
                {paymentLabel(method)}
              </Button>
            ))}
          </div>
        </fieldset>
        {sale.paymentMethod === 'CASH' && total > 0 && (
          <ChangeCalculator
            total={total}
            received={received}
            onReceivedChange={setReceived}
          />
        )}
        {(error || (productsError && products.length > 0)) && (
          <div role="alert" className="till-error">
            {error ?? productsError}
            {productsError && (
              <Button variant="secondary" onClick={() => void reload()}>
                Check stock again
              </Button>
            )}
          </div>
        )}
        <Button
          className="till-submit"
          disabled={lines.length === 0 || isLoading || productsError !== null}
          loading={isSaving}
          onClick={() => void recordSale()}
        >
          {isSaving ? 'Recording...' : 'Record sale'}
        </Button>
      </div>
    </fieldset>
  )

  return (
    <Workbench
      panelTitle="This sale"
      panel={panel}
      open={tillOpen}
      onOpenChange={setTillOpen}
      bar={
        <>
          <span>{lines.length === 0 ? 'No items yet' : count(pieces, 'item')}</span>
          <strong className="sign">{peso(total)}</strong>
          <span className="till-bar-go">
            Pay <AppIcon name="arrow-right" />
          </span>
        </>
      }
    >
      <PageHeader
        title="New Sale"
        description="Tap a product to add it. Tap again for one more."
      />
      {completed && (
        <SaleReceipt
          key={completed.sale.id}
          sale={completed.sale}
          change={completed.change}
          onDismiss={() => setCompleted(null)}
        />
      )}
      <ProductPicker
        {...state}
        mode="sale"
        disabled={isSaving}
        picked={new Map(sale.items.map((item) => [item.productId, item.quantity]))}
        onPick={addOne}
      />
    </Workbench>
  )
}
