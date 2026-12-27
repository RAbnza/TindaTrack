import { useState, type FormEvent } from 'react'
import { ApiError } from '../../api/api'
import { createProduct, updateProduct } from '../../api/products.api'
import { Button, ConfirmationDialog, useToast } from '../../components/ui'
import { FormField, Input } from '../../components/ui/Field'
import type { Product } from '../../types/product'

function errorMessage(error: unknown): string {
  if (!(error instanceof ApiError))
    return 'That wasn’t saved. Check your connection and try again.'
  if (error.status === 403) return 'Only the owner can change products.'
  if (error.status === 409) return 'Another product already has that code.'
  return error.message
}

type ProductFormProps = {
  /** The product to edit, or null to add one. */
  product: Product | null
  categories: string[]
  onSaved: () => Promise<void>
}

export function ProductForm({ product, categories, onSaved }: ProductFormProps) {
  const { showToast } = useToast()
  const [form, setForm] = useState({
    name: product?.name ?? '',
    sku: product?.sku ?? '',
    category: product?.category ?? '',
    sellingPrice: product?.sellingPrice ?? '',
    reorderLevel: String(product?.reorderLevel ?? 5),
  })
  const [error, setError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [confirming, setConfirming] = useState(false)

  const field = (name: keyof typeof form) => ({
    id: `product-${name}`,
    value: form[name],
    className: 'min-h-12',
    onChange: (event: { target: { value: string } }) => {
      setForm((current) => ({ ...current, [name]: event.target.value }))
      setError(null)
    },
  })

  async function save(change: () => Promise<unknown>, message: string) {
    if (isSaving) return
    setError(null)
    setIsSaving(true)
    try {
      await change()
      showToast({ variant: 'success', message })
      await onSaved()
    } catch (cause) {
      setError(errorMessage(cause))
    } finally {
      setConfirming(false)
      setIsSaving(false)
    }
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const reorderLevel = Number(form.reorderLevel)
    if (!Number.isInteger(reorderLevel) || reorderLevel < 0) {
      setError('“Warn me at” must be a whole number, 0 or more.')
      return
    }
    const input = {
      name: form.name,
      sku: form.sku,
      category: form.category.trim() || null,
      sellingPrice: form.sellingPrice,
      reorderLevel,
    }
    void (product
      ? save(() => updateProduct(product.id, input), `${form.name} updated.`)
      : save(
          () => createProduct(input),
          `${form.name} added. Receive stock to put some on the shelf.`,
        ))
  }

  return (
    <>
      <form onSubmit={handleSubmit} className="grid gap-5 p-5">
        <FormField id="product-name" label="Name">
          <Input {...field('name')} required autoComplete="off" />
        </FormField>
        <FormField
          id="product-sku"
          label="Code"
          hint="A short code of your own, like COLA-1L. No two products can share one."
        >
          <Input {...field('sku')} required autoComplete="off" />
        </FormField>
        <FormField
          id="product-category"
          label="Category (optional)"
          hint="Products are grouped by this when you sell."
        >
          <Input {...field('category')} list="product-categories" autoComplete="off" />
          <datalist id="product-categories">
            {categories.map((category) => (
              <option key={category} value={category} />
            ))}
          </datalist>
        </FormField>
        <div className="grid grid-cols-2 gap-4">
          <FormField id="product-sellingPrice" label="Selling price (₱)">
            <Input
              {...field('sellingPrice')}
              required
              inputMode="decimal"
              placeholder="75.00"
              autoComplete="off"
            />
          </FormField>
          <FormField id="product-reorderLevel" label="Warn me at">
            <Input
              {...field('reorderLevel')}
              required
              type="number"
              inputMode="numeric"
              min={0}
              step={1}
            />
          </FormField>
        </div>
        <p className="-mt-2 text-caption text-muted-foreground">
          You’ll see “Low stock” when only this many are left.
        </p>
        {error && (
          <p role="alert" className="till-error">
            {error}
          </p>
        )}
        <Button type="submit" className="till-submit" loading={isSaving}>
          {product ? 'Save changes' : 'Add product'}
        </Button>
        {product && (
          <div className="border-t border-border pt-5">
            <p className="text-ui text-muted-foreground">
              {product.active
                ? 'Not selling this anymore? Its past sales and stock history are kept.'
                : 'This product is hidden from sales and deliveries.'}
            </p>
            <Button
              variant="secondary"
              className="mt-3 w-full"
              disabled={isSaving}
              onClick={() =>
                product.active
                  ? setConfirming(true)
                  : void save(
                      () => updateProduct(product.id, { active: true }),
                      `${product.name} is for sale again.`,
                    )
              }
            >
              {product.active ? 'Stop selling' : 'Sell this again'}
            </Button>
          </div>
        )}
      </form>
      {product && (
        <ConfirmationDialog
          open={confirming}
          title={`Stop selling ${product.name}?`}
          description="It will be hidden from sales and deliveries. You can bring it back at any time."
          confirmLabel="Stop selling"
          loading={isSaving}
          onConfirm={() =>
            void save(
              () => updateProduct(product.id, { active: false }),
              `${product.name} is no longer for sale.`,
            )
          }
          onCancel={() => setConfirming(false)}
        />
      )}
    </>
  )
}
