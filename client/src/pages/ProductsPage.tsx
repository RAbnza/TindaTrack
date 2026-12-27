import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { AppIcon } from '../components/AppIcon'
import { PageContainer } from '../components/layout/PageContainer'
import { PanelSheet } from '../components/layout/PanelSheet'
import {
  Button,
  EmptyState,
  ErrorState,
  LoadingState,
  PageHeader,
} from '../components/ui'
import { ProductCard } from '../features/inventory/ProductCard'
import { ProductFilters } from '../features/inventory/ProductFilters'
import { ProductForm } from '../features/inventory/ProductForm'
import { useProductFilter } from '../features/inventory/useProductFilter'
import type { ProductsState } from '../features/inventory/useProducts'
import { count } from '../features/workspace/format'
import type { Product } from '../types/product'

export function ProductsPage({ products, isLoading, error, reload }: ProductsState) {
  const isOwner = useAuth().user?.role === 'OWNER'
  const [params] = useSearchParams()
  const filter = useProductFilter(products, {
    low: true,
    off: isOwner,
    start: params.get('show') === 'low' ? 'low' : 'all',
  })
  // Closing the sheet by accident keeps what was typed. Saving starts afresh.
  const [form, setForm] = useState<{
    saves: number
    open: boolean
    product: Product | null
  }>({ saves: 0, open: false, product: null })
  const categories = useMemo(
    () =>
      [...new Set(products.map((product) => product.category?.trim() ?? ''))]
        .filter(Boolean)
        .sort(),
    [products],
  )

  const openForm = (product: Product | null) =>
    setForm((current) => ({ ...current, open: true, product }))
  const closeForm = () => setForm((current) => ({ ...current, open: false }))

  const addButton = isOwner && (
    <Button onClick={() => openForm(null)}>
      <AppIcon name="plus" />
      Add product
    </Button>
  )
  const isFirstLoad = isLoading && products.length === 0

  return (
    <PageContainer>
      <PageHeader
        title="Products"
        description="What’s on the shelf right now, and what it sells for."
        actions={addButton}
      />
      {products.length > 0 && <ProductFilters filter={filter} />}
      {isFirstLoad ? (
        <LoadingState label="Loading products..." />
      ) : error ? (
        <div className="mt-5">
          <ErrorState
            title="Unable to load products"
            message={error}
            onRetry={() => void reload()}
          />
        </div>
      ) : products.length === 0 ? (
        <div className="mt-5">
          <EmptyState
            title="No products yet"
            description={
              isOwner
                ? 'Add what you sell, then receive stock to fill the shelf.'
                : 'The owner hasn’t added any products yet.'
            }
            action={addButton}
          />
        </div>
      ) : filter.matches.length === 0 ? (
        <EmptyState
          title="No products found"
          description="Try another name, code or category."
        />
      ) : (
        <>
          <p className="mb-3 text-ui text-muted-foreground" role="status">
            {count(filter.matches.length, 'product')}
          </p>
          <div className="inventory-product-grid">
            {filter.matches.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onEdit={isOwner ? () => openForm(product) : undefined}
              />
            ))}
          </div>
        </>
      )}
      {isOwner && (
        <PanelSheet
          open={form.open}
          title={form.product ? 'Edit product' : 'Add product'}
          side="right"
          onClose={closeForm}
        >
          <ProductForm
            key={`${form.product?.id ?? 'new'}-${form.saves}`}
            product={form.product}
            categories={categories}
            onSaved={async () => {
              setForm(({ saves }) => ({ saves: saves + 1, open: false, product: null }))
              await reload()
            }}
          />
        </PanelSheet>
      )}
    </PageContainer>
  )
}
