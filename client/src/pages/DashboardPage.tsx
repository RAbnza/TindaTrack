import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { AppIcon } from '../components/AppIcon'
import { ColumnChart } from '../components/charts/ColumnChart'
import { PageContainer } from '../components/layout/PageContainer'
import {
  Button,
  Card,
  EmptyState,
  ErrorState,
  LoadingState,
  PageHeader,
} from '../components/ui'
import {
  dayName,
  needsRestocking,
  piecesSold,
} from '../features/dashboard/insights'
import {
  BestSellers,
  BusyHours,
  LatestSales,
  PaymentSplit,
} from '../features/dashboard/SalesCharts'
import { StockByCategory, StockCheck } from '../features/dashboard/StockCharts'
import { useDashboard } from '../features/dashboard/useDashboard'
import { useSalesInsights } from '../features/dashboard/useSalesInsights'
import { useProducts } from '../features/inventory/useProducts'
import { count, peso } from '../features/workspace/format'

// The store's day, whatever the time zone of the person looking.
const dayFormatter = new Intl.DateTimeFormat('en-PH', {
  timeZone: 'Asia/Manila',
  weekday: 'long',
  month: 'long',
  day: 'numeric',
})
const hourFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Manila',
  hour: '2-digit',
  hourCycle: 'h23',
})

function getGreeting(): string {
  const hour = Number(hourFormatter.format(new Date()))
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

function Tag({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="price-tag">
      <dt>{label}</dt>
      <dd className="sign">{children}</dd>
    </div>
  )
}

export function DashboardPage() {
  const { user } = useAuth()
  const { dashboard, isLoading, error, reload } = useDashboard()
  const { products } = useProducts()
  const isOwner = dashboard?.role === 'OWNER'
  const { insights, failed, retry } = useSalesInsights(
    isOwner ? dashboard.date : null,
  )

  const header = (
    <PageHeader
      title="Dashboard"
      description={`${getGreeting()}${user ? `, ${user.name}` : ''}. It’s ${dayFormatter.format(new Date())}.`}
    />
  )

  if (isLoading) {
    return (
      <PageContainer>
        {header}
        <LoadingState label="Loading dashboard..." />
      </PageContainer>
    )
  }
  if (error || !dashboard) {
    return (
      <PageContainer>
        {header}
        <div className="mt-6">
          <ErrorState
            message={error ?? 'Unable to load dashboard.'}
            onRetry={() => void reload()}
          />
        </div>
      </PageContainer>
    )
  }

  const { metrics } = dashboard
  // The dashboard lists five at most. The product list has them all, and their
  // categories, once it arrives.
  const low =
    products.length > 0 ? needsRestocking(products) : dashboard.lowStockProducts
  const stockCheck = (
    <StockCheck
      low={low}
      lowCount={metrics.lowStockCount}
      outCount={metrics.outOfStockCount}
      total={metrics.activeProductCount}
    />
  )
  const saleButton = (
    <Link to="/sales/new" className="button-yellow">
      <AppIcon name="sale" />
      Start a sale
    </Link>
  )

  if (dashboard.role === 'STAFF') {
    return (
      <PageContainer>
        {header}
        <section aria-label="Your day" className="dash-board">
          <div className="dash-sign">
            <div>
              <h2>Sales you’ve recorded today</h2>
              <p className="dash-total sign">{dashboard.metrics.mySalesCount}</p>
            </div>
            <div className="dash-sign-actions">
              {saleButton}
              <Link to="/receiving" className="button-outline">
                <AppIcon name="receiving" />
                Receive stock
              </Link>
            </div>
          </div>
          <dl className="price-tags">
            <Tag label="Products">{metrics.activeProductCount}</Tag>
            <Tag label="Low stock">
              {metrics.lowStockCount - metrics.outOfStockCount}
            </Tag>
            <Tag label="None left">{metrics.outOfStockCount}</Tag>
          </dl>
        </section>
        <div className="dash-grid">
          {stockCheck}
          {products.length > 0 && <StockByCategory products={products} />}
        </div>
      </PageContainer>
    )
  }

  const { salesCount, totalSalesAmount, activeStaffCount } = dashboard.metrics
  const todayTotal = Number(totalSalesAmount)
  const yesterday = insights?.earlier.at(-1)
  const hasSales = insights !== null && insights.today.sales.length > 0
  const week = insights && [
    ...insights.earlier,
    { date: dashboard.date, total: todayTotal, count: salesCount },
  ]

  return (
    <PageContainer>
      {header}
      <section aria-label="Today" className="dash-board">
        <div className="dash-sign">
          <div>
            <h2>Today’s sales</h2>
            <p className="dash-total sign">{peso(todayTotal)}</p>
            {yesterday && (
              <p className="dash-compare">
                {yesterday.count === 0
                  ? 'No sales were recorded yesterday.'
                  : `Yesterday ended at ${peso(yesterday.total)}.`}
              </p>
            )}
            <div className="dash-sign-actions">{saleButton}</div>
          </div>
          {week && (
            <div className="dash-week">
              <h3>The last 7 days</h3>
              <ColumnChart
                label="Sales over the last 7 days"
                highlight={dashboard.date}
                columns={week.map((day) => {
                  const today = day.date === dashboard.date
                  return {
                    key: day.date,
                    tick: today ? 'Today' : dayName(day.date, 'short'),
                    label: today ? 'Today so far' : dayName(day.date, 'long'),
                    value: day.total,
                    shown: peso(day.total),
                    detail: count(day.count, 'sale'),
                  }
                })}
              />
            </div>
          )}
        </div>
        <dl className="price-tags">
          <Tag label="Sales">{salesCount}</Tag>
          <Tag label="Average sale">
            {peso(salesCount > 0 ? todayTotal / salesCount : 0)}
          </Tag>
          <Tag label="Items sold">{insights ? piecesSold(insights.today) : '–'}</Tag>
          <Tag label="Products">{metrics.activeProductCount}</Tag>
          <Tag label="Staff">{activeStaffCount}</Tag>
        </dl>
      </section>

      {failed && (
        <Card className="mt-5 flex flex-wrap items-center justify-between gap-3 p-4">
          <p role="alert">The sales charts didn’t load.</p>
          <Button variant="secondary" onClick={retry}>
            Try again
          </Button>
        </Card>
      )}

      <div className="dash-grid">
        {insights &&
          (hasSales ? (
            <>
              <BusyHours report={insights.today} />
              <BestSellers report={insights.today} products={products} />
            </>
          ) : (
            <div className="dash-full">
              <EmptyState
                title="No sales yet today"
                description="Best sellers, busy hours and payments show up here after the first sale."
              />
            </div>
          ))}
        <div className="dash-stack dash-wide">
          {stockCheck}
          {/* With little to restock, there is room beside the latest sales. */}
          {hasSales && low.length < 3 && products.length > 0 && (
            <StockByCategory products={products} />
          )}
        </div>
        <div className="dash-stack">
          {hasSales ? (
            <>
              <PaymentSplit report={insights.today} />
              <LatestSales report={insights.today} />
            </>
          ) : (
            products.length > 0 && <StockByCategory products={products} />
          )}
        </div>
      </div>
    </PageContainer>
  )
}
