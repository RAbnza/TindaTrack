import { useAuth } from '../auth/useAuth'
import { AppIcon, type AppIconName } from '../components/AppIcon'
import { PageContainer } from '../components/layout/PageContainer'
import { useWorkspaceInspector } from '../components/layout/useWorkspaceInspector'
import { ProductDrawing } from '../components/store/ProductDrawing'
import {
  Badge,
  Card,
  EmptyState,
  ErrorState,
  LoadingState,
  PageHeader,
} from '../components/ui'
import { useDashboard } from '../features/dashboard/useDashboard'
import { Link } from 'react-router-dom'

const pesoFormatter = new Intl.NumberFormat('en-PH', {
  style: 'currency',
  currency: 'PHP',
})

// The store's day, whatever the time zone of the person looking.
const dayFormatter = new Intl.DateTimeFormat('en-PH', {
  timeZone: 'Asia/Manila',
  weekday: 'long',
  month: 'long',
  day: 'numeric',
})

function getGreeting(): string {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

type MetricProps = {
  label: string
  value: string | number
  tone?: 'warning' | 'danger'
}

function Metric({ label, value, tone }: MetricProps) {
  return (
    <Card surface="bare">
      <h2 className="text-sm font-medium">{label}</h2>
      <p
        className={[
          'metric-value sign',
          tone === 'warning'
            ? 'text-warning'
            : tone === 'danger'
              ? 'text-destructive'
              : '',
        ].join(' ')}
      >
        {value}
      </p>
    </Card>
  )
}

type QuickLinkProps = {
  to: string
  children: string
  primary?: boolean
  icon: AppIconName
}

function QuickLink({ to, children, icon, primary = false }: QuickLinkProps) {
  return (
    <Link
      to={to}
      className={`quick-action ${primary ? 'quick-action-main' : ''}`}
    >
      <AppIcon name={icon} />
      {children}
    </Link>
  )
}

export function DashboardPage() {
  const { user } = useAuth()
  const { dashboard, isLoading, error, reload } = useDashboard()
  const { selectedProduct, selectProduct } = useWorkspaceInspector()
  const pageHeader = (
    <PageHeader
      title="Dashboard"
      description={`${getGreeting()}${user ? `, ${user.name}` : ''}. It’s ${dayFormatter.format(new Date())}.`}
    />
  )

  if (isLoading) {
    return (
      <PageContainer>
        {pageHeader}
        <LoadingState label="Loading dashboard..." />
      </PageContainer>
    )
  }

  if (error || !dashboard) {
    return (
      <PageContainer>
        {pageHeader}
        <div className="mt-6">
          <ErrorState
            message={error ?? 'Unable to load dashboard.'}
            onRetry={() => void reload()}
          />
        </div>
      </PageContainer>
    )
  }

  return (
    <PageContainer>
      {pageHeader}

      <section aria-label="Store metrics" className="sales-board mt-6">
        <div className="sales-sign">
          {dashboard.role === 'OWNER' ? (
            <>
              <Metric
                label="Today's sales"
                value={pesoFormatter.format(
                  Number(dashboard.metrics.totalSalesAmount),
                )}
              />
              <Metric
                label="Transactions"
                value={dashboard.metrics.salesCount}
              />
            </>
          ) : (
            <Metric
              label="Sales you've recorded"
              value={dashboard.metrics.mySalesCount}
            />
          )}
        </div>

        <div className="sales-counter">
          <Metric
            label="Low stock"
            value={dashboard.metrics.lowStockCount}
            tone={dashboard.metrics.lowStockCount > 0 ? 'warning' : undefined}
          />
          <Metric
            label="Out of stock"
            value={dashboard.metrics.outOfStockCount}
            tone={dashboard.metrics.outOfStockCount > 0 ? 'danger' : undefined}
          />
          <Metric
            label="Active products"
            value={dashboard.metrics.activeProductCount}
          />
          {dashboard.role === 'OWNER' && (
            <Metric
              label="Active staff"
              value={dashboard.metrics.activeStaffCount}
            />
          )}
        </div>
      </section>

      <div className="dashboard-sections">
        <section aria-labelledby="attention-heading" className="min-w-0">
          <h2 id="attention-heading" className="sign mb-3 text-xl">
            Needs restocking
          </h2>
          {dashboard.lowStockProducts.length === 0 ? (
            <EmptyState
              title="No low-stock products"
              description="Nothing currently needs restocking attention."
            />
          ) : (
            <Card className="overflow-hidden">
              <ul className="divide-y divide-border">
                {dashboard.lowStockProducts.map((product) => {
                  const outOfStock = product.currentStock <= 0

                  return (
                    <li key={product.id}>
                      <button
                        type="button"
                        aria-label={'View stock details for ' + product.name}
                        aria-pressed={selectedProduct?.id === product.id}
                        onClick={() => selectProduct(product)}
                        data-selected={selectedProduct?.id === product.id}
                        className="restock-row"
                      >
                        <ProductDrawing product={product} />
                        <span className="min-w-0 flex-1">
                          <span className="block font-semibold wrap-break-words">
                            {product.name}
                          </span>
                          <span className="block text-caption break-all text-muted-foreground">
                            {product.sku}
                          </span>
                          <span className="mt-0.5 block text-ui text-secondary-foreground">
                            {product.currentStock} left, reorder at{' '}
                            {product.reorderLevel}
                          </span>
                        </span>
                        <Badge
                          variant={outOfStock ? 'danger' : 'warning'}
                          className="shrink-0"
                        >
                          {outOfStock ? 'Out of stock' : 'Low stock'}
                        </Badge>
                      </button>
                    </li>
                  )
                })}
              </ul>
            </Card>
          )}
        </section>

        <section aria-labelledby="actions-heading" className="min-w-0">
          <h2 id="actions-heading" className="sign mb-3 text-xl">
            Quick actions
          </h2>
          <div className="grid gap-2">
            <QuickLink to="/sales/new" icon="sale" primary>
              New Sale
            </QuickLink>
            <QuickLink to="/receiving" icon="receiving">
              Receive Stock
            </QuickLink>
            {dashboard.role === 'OWNER' ? (
              <>
                <QuickLink to="/adjustments" icon="adjustment">
                  Adjust Stock
                </QuickLink>
                <QuickLink to="/reports" icon="reports">
                  Reports
                </QuickLink>
              </>
            ) : (
              <QuickLink to="/inventory" icon="inventory">
                Inventory
              </QuickLink>
            )}
          </div>
        </section>
      </div>
    </PageContainer>
  )
}
