import { useState } from 'react'
import { ApiError } from '../api/api'
import { createStockAdjustment } from '../api/stock-adjustments.api'
import { refreshSelection } from '../api/workspace.api'
import { AppIcon } from '../components/AppIcon'
import { ProductDrawing } from '../components/store/ProductDrawing'
import {
  Button,
  ConfirmationDialog,
  PageHeader,
  useToast,
} from '../components/ui'
import { FormField, Input } from '../components/ui/Field'
import { QuantityControl } from '../components/ui/QuantityControl'
import { Workbench } from '../components/workspace/Workbench'
import {
  correctionDelta,
  correctionKinds,
  correctionReason,
  emptyCorrection,
  type Correction,
} from '../features/inventory/correction'
import { ProductPicker } from '../features/inventory/ProductPicker'
import type { ProductsState } from '../features/inventory/useProducts'
import { useLinkedProducts } from '../features/workspace/useLinkedProducts'

export function AdjustStockPage(state: ProductsState) {
  const { products, isLoading, error: productsError, reload } = state
  const { showToast } = useToast()
  const [linkedId] = useLinkedProducts()
  const [productId, setProductId] = useState<number | null>(linkedId ?? null)
  const [correction, setCorrection] = useState(emptyCorrection)
  const [sheetOpen, setSheetOpen] = useState(linkedId !== undefined)
  const [confirming, setConfirming] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  const product = products.find((item) => item.id === productId && item.active)
  const stock = product?.currentStock ?? 0
  const { kind } = correction
  const delta = correctionDelta(correction, stock)
  const after = delta === null ? null : stock + delta
  const reason = correctionReason(correction)

  function change(next: Partial<Correction>) {
    setCorrection((current) => ({ ...current, ...next }))
    setError(null)
  }

  function choose(id: number) {
    if (id !== productId) setCorrection(emptyCorrection)
    setProductId(id)
    setError(null)
    setSheetOpen(true)
  }

  function problem(): string | null {
    if (kind === null) return 'Choose what happened first.'
    if (delta === null)
      return kind === 'COUNTED'
        ? 'Type how many are really on the shelf.'
        : 'Type how many, as a whole number.'
    if (delta === 0) return 'The count matches, so there is nothing to correct.'
    if (stock + delta < 0) return `There are only ${stock} on record.`
    if (!reason) return 'Write down what happened.'
    return null
  }

  async function review() {
    if (!product || isSaving) return
    const wrong = problem()
    setError(wrong)
    if (wrong) return
    if (kind === 'COUNTED') {
      // A count only makes sense against today's record, so make sure nothing
      // was sold or delivered since this page loaded.
      setIsSaving(true)
      try {
        const [current] = await refreshSelection([product.id])
        if (current?.currentStock !== stock) {
          setError(
            'Something was sold or delivered while you were counting. The record is updated, so count again.',
          )
          await reload()
          return
        }
      } catch {
        setError('Couldn’t check the latest stock. Try again.')
        return
      } finally {
        setIsSaving(false)
      }
    }
    if (delta !== null && delta < 0) setConfirming(true)
    else await save()
  }

  async function save() {
    if (!product || !delta || isSaving) return
    setError(null)
    setIsSaving(true)
    try {
      await createStockAdjustment({
        productId: product.id,
        quantityDelta: delta,
        reason,
      })
      showToast({
        variant: 'success',
        message: `Correction saved. ${product.name}: ${stock} → ${stock + delta}.`,
      })
      setProductId(null)
      setCorrection(emptyCorrection)
      setSheetOpen(false)
      await reload()
    } catch (cause) {
      setError(
        cause instanceof ApiError
          ? cause.message
          : 'The correction wasn’t saved. Check your connection and try again.',
      )
      if (cause instanceof ApiError && cause.status === 400) await reload()
    } finally {
      setConfirming(false)
      setIsSaving(false)
    }
  }

  const panel = !product ? (
    <p className="till-empty">
      {isLoading ? 'Loading...' : 'Tap the product that needs correcting.'}
    </p>
  ) : (
    <fieldset className="till-panel" disabled={isSaving}>
      <div className="till-body">
        <div className="correction-product">
          <ProductDrawing product={product} />
          <div className="min-w-0 flex-1">
            <h3 className="font-semibold wrap-break-words">{product.name}</h3>
            <p className="text-caption text-muted-foreground">{product.sku}</p>
          </div>
          <p className="text-right text-caption text-muted-foreground">
            <strong className="sign block text-3xl leading-none text-foreground">
              {stock}
            </strong>
            on record
          </p>
        </div>

        <fieldset className="min-w-0">
          <legend className="mb-2 text-ui font-medium">What happened?</legend>
          <div className="grid grid-cols-2 gap-2">
            {correctionKinds.map(({ value, label }) => (
              <Button
                key={value}
                variant={kind === value ? 'primary' : 'secondary'}
                aria-pressed={kind === value}
                onClick={() => change({ kind: value })}
              >
                {label}
              </Button>
            ))}
          </div>
        </fieldset>

        {kind === 'COUNTED' && (
          <FormField id="counted" label="How many are really on the shelf?">
            <Input
              id="counted"
              type="number"
              inputMode="numeric"
              min={0}
              step={1}
              autoFocus
              value={correction.counted}
              onChange={(event) => change({ counted: event.target.value })}
              className="count-input sign"
            />
          </FormField>
        )}
        {kind === 'OTHER' && (
          <div
            className="grid grid-cols-2 gap-2"
            role="group"
            aria-label="Take away or add"
          >
            {[false, true].map((adding) => (
              <Button
                key={String(adding)}
                variant={correction.adding === adding ? 'primary' : 'secondary'}
                aria-pressed={correction.adding === adding}
                onClick={() => change({ adding })}
              >
                {adding ? 'Add stock' : 'Take away'}
              </Button>
            ))}
          </div>
        )}
        {kind !== null && kind !== 'COUNTED' && (
          <div>
            <p className="mb-2 text-ui font-medium">How many?</p>
            <QuantityControl
              label="How many"
              value={correction.quantity}
              max={correction.adding && kind === 'OTHER' ? undefined : stock}
              onChange={(quantity) => change({ quantity })}
            />
          </div>
        )}
        {kind !== null && (
          <FormField
            id="correction-note"
            label={kind === 'OTHER' ? 'What happened?' : 'Note (optional)'}
          >
            <textarea
              id="correction-note"
              rows={2}
              className="field-control resize-y"
              value={correction.note}
              onChange={(event) => change({ note: event.target.value })}
            />
          </FormField>
        )}
      </div>

      <div className="till-foot">
        {delta !== null && after !== null && (
          <p className="correction-answer" role="status">
            {delta === 0 ? (
              'The count matches. Nothing to correct.'
            ) : (
              <>
                <strong className="sign">
                  {stock} → {after}
                </strong>
                <span>
                  {Math.abs(delta)} {delta < 0 ? 'fewer' : 'more'}
                </span>
              </>
            )}
          </p>
        )}
        {(error || productsError) && (
          <p role="alert" className="till-error">
            {error ?? productsError}
          </p>
        )}
        <Button
          className="till-submit"
          disabled={isLoading || productsError !== null}
          loading={isSaving}
          onClick={() => void review()}
        >
          {isSaving ? 'Saving...' : 'Save correction'}
        </Button>
      </div>
    </fieldset>
  )

  return (
    <>
      <Workbench
        panelTitle="Correction"
        panel={panel}
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        bar={
          product ? (
            <>
              <span className="truncate">{product.name}</span>
              <strong className="sign">{stock}</strong>
              <span className="till-bar-go">
                Correct <AppIcon name="arrow-right" />
              </span>
            </>
          ) : (
            <span>Tap the product that needs correcting</span>
          )
        }
      >
        <PageHeader
          title="Correct Stock"
          description="For when the shelf and the record don’t match. Every correction is saved with its reason."
        />
        <ProductPicker
          {...state}
          mode="choose"
          disabled={isSaving}
          picked={new Map(productId === null ? [] : [[productId, 1]])}
          onPick={(picked) => choose(picked.id)}
        />
      </Workbench>
      <ConfirmationDialog
        open={confirming}
        title="Take these off the record?"
        description={
          product && after !== null
            ? `${product.name} goes from ${stock} to ${after}. Reason: ${reason}.`
            : ''
        }
        confirmLabel="Yes, save it"
        cancelLabel="Go back"
        loading={isSaving}
        onConfirm={() => void save()}
        onCancel={() => setConfirming(false)}
      />
    </>
  )
}
