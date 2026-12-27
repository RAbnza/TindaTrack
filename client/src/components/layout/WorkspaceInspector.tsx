import { Link } from 'react-router-dom'
import type { UserRole } from '../../types/auth'
import { ProductDrawing } from '../store/ProductDrawing'
import { Badge, Button } from '../ui'
import type { WorkspaceProduct } from './workspace-context'
import { useWorkspaceInspector } from './useWorkspaceInspector'

const pesoFormatter = new Intl.NumberFormat('en-PH', {
  style: 'currency',
  currency: 'PHP',
})

const actionClass =
  'quick-action justify-center text-center text-sm'

/** Everything about the product picked on the dashboard or in the inventory. */
export function WorkspaceInspector({ product, role }: {
  product: WorkspaceProduct
  role: UserRole
}) {
  const { clearSelection } = useWorkspaceInspector()
  const outOfStock = product.currentStock <= 0
  const lowStock = product.currentStock <= product.reorderLevel

  const details = [
    ['SKU', product.sku],
    product.category !== undefined && ['Category', product.category || 'Uncategorized'],
    product.sellingPrice !== undefined && [
      'Selling price',
      pesoFormatter.format(Number(product.sellingPrice)),
    ],
    ['Reorder level', product.reorderLevel],
  ].filter((detail) => detail !== false)

  return (
    <div className="p-5">
      <div className="item-shelf rounded-t-md">
        <ProductDrawing product={product} />
        <p
          className={[
            'item-stock',
            outOfStock ? 'text-destructive' : lowStock ? 'text-warning' : '',
          ].join(' ')}
        >
          <span className="sign">{product.currentStock}</span> in stock
        </p>
      </div>

      <h3 className="sign mt-5 text-2xl leading-tight wrap-break-words">
        {product.name}
      </h3>
      <Badge
        className="mt-2"
        variant={outOfStock ? 'danger' : lowStock ? 'warning' : 'success'}
      >
        {outOfStock ? 'Out of stock' : lowStock ? 'Low stock' : 'In stock'}
      </Badge>

      <dl className="detail-list mt-5">
        {details.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-5 grid gap-2">
        <Link to="/receiving" className={`${actionClass} quick-action-main`}>
          Receive Stock
        </Link>
        {role === 'OWNER' && (
          <Link to="/adjustments" className={actionClass}>
            Adjust Stock
          </Link>
        )}
        <Button variant="ghost" onClick={clearSelection}>
          Close details
        </Button>
      </div>
    </div>
  )
}
