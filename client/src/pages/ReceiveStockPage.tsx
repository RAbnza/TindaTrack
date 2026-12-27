import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ApiError } from '../api/api'
import { createStockReceipt } from '../api/stock-receipts.api'
import { AppIcon } from '../components/AppIcon'
import { Button, PageHeader, useToast } from '../components/ui'
import { FormField, Input, Select } from '../components/ui/Field'
import { TillLine, TillLines } from '../components/workspace/TillLines'
import { Workbench } from '../components/workspace/Workbench'
import { ProductPicker } from '../features/inventory/ProductPicker'
import type { ProductsState } from '../features/inventory/useProducts'
import { useSuppliers } from '../features/receiving/useSuppliers'
import { useDraft } from '../features/workspace/draft'
import { count, peso } from '../features/workspace/format'
import { useLinkedProducts } from '../features/workspace/useLinkedProducts'
import type { Product } from '../types/product'

type DeliveryDraft = {
  supplierId: number | null
  referenceNo: string
  items: Array<{ productId: number; quantity: number; unitCost: string }>
}

const emptyDelivery: DeliveryDraft = {
  supplierId: null,
  referenceNo: '',
  items: [],
}

function withProducts(delivery: DeliveryDraft, ids: number[]): DeliveryDraft {
  const missing = ids.filter(
    (id) => !delivery.items.some((item) => item.productId === id),
  )
  return {
    ...delivery,
    items: [
      ...delivery.items,
      ...missing.map((productId) => ({ productId, quantity: 1, unitCost: '' })),
    ],
  }
}

const isCost = (value: string) => /^\d+(?:\.\d{1,2})?$/.test(value.trim())

export function ReceiveStockPage(state: ProductsState) {
  const { products, isLoading, error: productsError, reload } = state
  const suppliers = useSuppliers()
  const { showToast } = useToast()
  const linked = useLinkedProducts()
  const [delivery, setDelivery] = useDraft('delivery', emptyDelivery, (saved) =>
    withProducts(saved, linked),
  )
  const [latest, setLatest] = useState<{ id: number } | null>(null)
  const [tillOpen, setTillOpen] = useState(linked.length > 0)
  const [error, setError] = useState<string | null>(null)
  // Empty cost boxes only turn red after a first try at saving.
  const [tried, setTried] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  const productsById = new Map(products.map((product) => [product.id, product]))
  const lines = delivery.items.map((item) => {
    const product = productsById.get(item.productId)
    const typed = item.unitCost.trim() !== ''
    return {
      ...item,
      product,
      cost: isCost(item.unitCost) ? Number(item.unitCost) : null,
      showCostProblem: (tried || typed) && !isCost(item.unitCost),
      problem:
        products.length > 0 && !product?.active
          ? 'This is no longer for sale. Remove it to go on.'
          : !Number.isInteger(item.quantity) || item.quantity < 1
            ? 'Type how many, as a whole number.'
            : !isCost(item.unitCost) && typed
              ? 'Type the cost as pesos, like 52.50.'
              : !typed && tried
                ? 'Type what each one cost.'
                : null,
    }
  })
  const pieces = lines.reduce((sum, line) => sum + line.quantity, 0)
  const total = lines.reduce(
    (sum, line) => sum + (line.cost ?? 0) * line.quantity,
    0,
  )
  const supplier = suppliers.suppliers.find(
    (item) => item.id === delivery.supplierId,
  )

  function change(next: Partial<DeliveryDraft>) {
    setDelivery((current) => ({ ...current, ...next }))
    setError(null)
  }
  function changeItem(
    productId: number,
    next: Partial<DeliveryDraft['items'][number]>,
  ) {
    change({
      items: delivery.items.map((item) =>
        item.productId === productId ? { ...item, ...next } : item,
      ),
    })
  }
  function addOne({ id }: Product) {
    const item = delivery.items.find((line) => line.productId === id)
    if (item) changeItem(id, { quantity: item.quantity + 1 })
    else change(withProducts(delivery, [id]))
    setLatest({ id })
  }

  async function recordDelivery() {
    if (isSaving) return
    setTried(true)
    if (!supplier) {
      setError('Choose who delivered it.')
      document.getElementById('supplier')?.focus()
      return
    }
    const wrong = lines.find((line) => line.problem || line.cost === null)
    if (wrong) {
      setError(
        wrong.cost === null && wrong.unitCost.trim() === ''
          ? `Type what each ${wrong.product?.name ?? 'item'} cost.`
          : 'Fix the item marked in red first.',
      )
      document
        .getElementById(
          `${wrong.cost === null ? 'cost' : 'quantity'}-${wrong.productId}`,
        )
        ?.focus()
      return
    }
    setError(null)
    setIsSaving(true)
    try {
      await createStockReceipt({
        supplierId: supplier.id,
        referenceNo: delivery.referenceNo.trim() || null,
        items: delivery.items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
          unitCost: item.unitCost.trim(),
        })),
      })
      setDelivery(emptyDelivery)
      setTried(false)
      setTillOpen(false)
      showToast({
        variant: 'success',
        message: `Delivery recorded. ${count(pieces, 'item')} added to the shelf.`,
      })
      await reload()
    } catch (cause) {
      setError(
        cause instanceof ApiError
          ? cause.message
          : 'The delivery wasn’t recorded. Check your connection and try again.',
      )
      if (cause instanceof ApiError && cause.status === 400) await reload()
    } finally {
      setIsSaving(false)
    }
  }

  const noSuppliers =
    !suppliers.isLoading &&
    !suppliers.error &&
    suppliers.suppliers.length === 0

  const panel = (
    <fieldset className="till-panel" disabled={isSaving}>
      <div className="till-head">
        <FormField id="supplier" label="Delivered by">
          <Select
            id="supplier"
            value={supplier?.id ?? ''}
            disabled={suppliers.isLoading}
            onChange={(event) =>
              change({ supplierId: Number(event.target.value) || null })
            }
          >
            <option value="">
              {suppliers.isLoading ? 'Loading suppliers...' : 'Choose supplier'}
            </option>
            {suppliers.suppliers.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </Select>
        </FormField>
        <FormField id="reference-no" label="Receipt no.">
          <Input
            id="reference-no"
            value={delivery.referenceNo}
            autoComplete="off"
            placeholder="Optional"
            onChange={(event) => change({ referenceNo: event.target.value })}
          />
        </FormField>
        {suppliers.error && (
          <div role="alert" className="till-error col-span-full">
            {suppliers.error}
            <Button variant="secondary" onClick={() => void suppliers.reload()}>
              Try again
            </Button>
          </div>
        )}
        {noSuppliers && (
          <p role="status" className="col-span-full text-ui text-warning">
            There are no suppliers yet. The owner can add one on the{' '}
            <Link to="/suppliers" className="underline">
              Suppliers page
            </Link>
            .
          </p>
        )}
      </div>
      <TillLines
        latest={latest}
        clearLabel="Clear this delivery"
        onClear={() => {
          setDelivery(emptyDelivery)
          setTried(false)
          setError(null)
        }}
        empty={lines.length === 0 && 'Tap each product that was delivered.'}
      >
        {lines.map((line) => (
          <TillLine
            key={line.productId}
            id={line.productId}
            product={line.product}
            detail={`${line.product?.currentStock ?? 0} on the shelf now`}
            total={line.cost === null ? '' : peso(line.cost * line.quantity)}
            quantity={line.quantity}
            problem={line.problem}
            onQuantity={(quantity) => changeItem(line.productId, { quantity })}
            onRemove={() =>
              change({
                items: delivery.items.filter(
                  (item) => item.productId !== line.productId,
                ),
              })
            }
          >
            <div className="cost-field">
              <label htmlFor={`cost-${line.productId}`}>
                <span className="sr-only">{line.product?.name} </span>Cost each
              </label>
              <Input
                id={`cost-${line.productId}`}
                type="text"
                inputMode="decimal"
                autoComplete="off"
                placeholder="₱ 0.00"
                aria-invalid={line.showCostProblem}
                value={line.unitCost}
                onChange={(event) =>
                  changeItem(line.productId, { unitCost: event.target.value })
                }
              />
            </div>
          </TillLine>
        ))}
      </TillLines>
      <div className="till-foot">
        <p className="till-total" role="status">
          <span>Delivery cost, {count(pieces, 'item')}</span>
          <strong className="sign">{peso(total)}</strong>
        </p>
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
          onClick={() => void recordDelivery()}
        >
          {isSaving ? 'Recording...' : 'Record delivery'}
        </Button>
      </div>
    </fieldset>
  )

  return (
    <Workbench
      panelTitle="This delivery"
      panel={panel}
      open={tillOpen}
      onOpenChange={setTillOpen}
      bar={
        <>
          <span>{lines.length === 0 ? 'No items yet' : count(pieces, 'item')}</span>
          <strong className="sign">{peso(total)}</strong>
          <span className="till-bar-go">
            Finish <AppIcon name="arrow-right" />
          </span>
        </>
      }
    >
      <PageHeader
        title="Receive Stock"
        description="Tap each product that was delivered, then type how many and what they cost."
      />
      <ProductPicker
        {...state}
        mode="delivery"
        disabled={isSaving}
        picked={
          new Map(delivery.items.map((item) => [item.productId, item.quantity]))
        }
        onPick={addOne}
      />
    </Workbench>
  )
}
