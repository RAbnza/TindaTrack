import { beforeEach, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react'
import { Route, Routes } from 'react-router-dom'
import { AuthContext } from '../auth/auth-context'
import { AppShell } from '../components/AppShell'
import { getDashboard } from '../api/dashboard.api'
import { createProduct, getProducts, updateProduct } from '../api/products.api'
import { getDailySales } from '../api/reports.api'
import { browseDailySales } from '../api/workspace.api'
import { createInitialOwner } from '../api/setup.api'
import { DashboardPage } from '../pages/DashboardPage'
import { ProductsPage } from '../pages/ProductsPage'
import { SetupPage } from '../pages/SetupPage'
import type { Product } from '../types/product'
import type { UserRole } from '../types/auth'
import type { DashboardResponse } from '../types/dashboard'
import type { DailySalesReport } from '../types/report'
import { productsState, renderWithRouter } from './test-utils'

vi.mock('../api/dashboard.api', () => ({ getDashboard: vi.fn() }))
vi.mock('../api/products.api', () => ({
  createProduct: vi.fn(),
  getProducts: vi.fn(),
  updateProduct: vi.fn(),
}))
vi.mock('../api/reports.api', () => ({ getDailySales: vi.fn() }))
vi.mock('../api/workspace.api', () => ({ browseDailySales: vi.fn() }))
vi.mock('../api/setup.api', () => ({ createInitialOwner: vi.fn() }))
beforeEach(() => vi.clearAllMocks())

const products: Product[] = [
  {
    id: 1,
    name: 'Milk',
    sku: 'MILK-01',
    category: 'Dairy',
    sellingPrice: '85.00',
    reorderLevel: 5,
    active: true,
    currentStock: 2,
    lowStock: true,
  },
  {
    id: 2,
    name: 'Rice',
    sku: 'RICE-02',
    category: 'Staples',
    sellingPrice: '55.00',
    reorderLevel: 5,
    active: true,
    currentStock: 30,
    lowStock: false,
  },
]

function renderWorkspace(
  page: React.ReactElement,
  role: UserRole,
  route: string,
) {
  return renderWithRouter(
    <AuthContext.Provider
      value={{
        user: { id: 1, name: 'Alex', email: 'alex@test.local', role },
        isAuthenticated: true,
        login: async () => {},
        logout: () => {},
      }}
    >
      <AppShell>{page}</AppShell>
    </AuthContext.Provider>,
    route,
  )
}

const report: DailySalesReport = {
  date: '2026-10-02',
  saleCount: 2,
  totalSalesAmount: '170.00',
  // 7:10 and 7:40 in the morning in Manila.
  sales: [
    ['2026-10-01T23:10:00Z', 'CASH', 1, 'Milk', 1, '85.00'],
    ['2026-10-01T23:40:00Z', 'GCASH', 2, 'Rice', 5, '85.00'],
  ].map(([createdAt, paymentMethod, productId, productName, quantity, total], i) => ({
    id: i + 1,
    createdAt,
    paymentMethod,
    recordedBy: { id: 1, name: 'Alex' },
    totalAmount: total,
    items: [{ productId, productName, quantity, unitPrice: '17.00', lineTotal: total }],
  })) as DailySalesReport['sales'],
}

function mockDashboard(role: UserRole) {
  const shared = { lowStockCount: 1, outOfStockCount: 0, activeProductCount: 82 }
  vi.mocked(getDashboard).mockResolvedValue({
    role,
    date: '2026-10-02',
    metrics:
      role === 'OWNER'
        ? { ...shared, salesCount: 2, totalSalesAmount: '170.00', activeStaffCount: 3 }
        : { ...shared, mySalesCount: 7 },
    lowStockProducts: [products[0]],
  } as DashboardResponse)
  vi.mocked(getProducts).mockResolvedValue(products)
  vi.mocked(getDailySales).mockResolvedValue(report)
  vi.mocked(browseDailySales).mockImplementation(async ({ date }) => ({
    date,
    saleCount: 4,
    totalSalesAmount: date === '2026-10-01' ? '320.00' : '100.00',
    sales: [],
    pagination: { page: 1, pageSize: 1, total: 4, totalPages: 4 },
  }))
}

it('charts the owner’s day from the sales reports', async () => {
  mockDashboard('OWNER')
  renderWorkspace(<DashboardPage />, 'OWNER', '/dashboard')
  const today = within(await screen.findByRole('region', { name: 'Today' }))
  expect(await today.findByText('Yesterday ended at ₱320.00.')).toBeInTheDocument()
  expect(today.getByText('Average sale').parentElement).toHaveTextContent('₱85.00')
  expect(today.getByText('Items sold').parentElement).toHaveTextContent('6')
  const week = within(today.getByRole('group', { name: 'Sales over the last 7 days' }))
  expect(week.getAllByRole('img')).toHaveLength(7)
  expect(week.getByRole('img', { name: 'Today so far: ₱170.00, 2 sales' })).toBeInTheDocument()
  expect(vi.mocked(browseDailySales).mock.calls.map(([query]) => query.date)).toEqual([
    '2026-09-26', '2026-09-27', '2026-09-28', '2026-09-29', '2026-09-30', '2026-10-01',
  ])

  const hours = within(screen.getByRole('region', { name: 'Sales by the hour' }))
  expect(hours.getByRole('img', { name: '7 AM to 8 AM: ₱170.00, 2 sales' })).toBeInTheDocument()
  fireEvent.click(hours.getByRole('button', { name: /^Table/ }))
  expect(hours.getByRole('row', { name: '7 AM 2 ₱170.00' })).toBeInTheDocument()

  const sellers = within(screen.getByRole('region', { name: 'Best sellers' }))
  const [first, second] = sellers.getAllByRole('listitem')
  expect(first).toHaveTextContent('Rice₱85.005 sold')
  expect(second).toHaveTextContent('Milk₱85.001 sold')
  const paid = within(screen.getByRole('region', { name: 'How they paid' }))
  expect(paid.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
    'Cash1 sale₱85.0050%',
    'GCash1 sale₱85.0050%',
    'Maya0 sales₱0.000%',
  ])
})

it('shows staff their own sales and the stock, and asks for no reports', async () => {
  mockDashboard('STAFF')
  renderWorkspace(<DashboardPage />, 'STAFF', '/dashboard')
  expect(
    (await screen.findByText('Sales you’ve recorded today')).parentElement,
  ).toHaveTextContent('7')
  expect(await screen.findByRole('region', { name: 'On the shelf' })).toBeInTheDocument()
  expect(screen.queryByText('Today’s sales')).not.toBeInTheDocument()
  expect(getDailySales).not.toHaveBeenCalled()
  expect(browseDailySales).not.toHaveBeenCalled()
})

it('starts a delivery from what is running low', async () => {
  mockDashboard('OWNER')
  renderWorkspace(<DashboardPage />, 'OWNER', '/dashboard')
  const stock = within(await screen.findByRole('region', { name: 'Stock check' }))
  expect(stock.getByText('2 left')).toBeInTheDocument()
  expect(stock.getByRole('link', { name: 'Receive Milk' })).toHaveAttribute(
    'href',
    '/receiving?products=1',
  )
  expect(stock.getByRole('link', { name: 'Start a delivery with it' })).toHaveAttribute(
    'href',
    '/receiving?products=1',
  )
})

it('keeps the day’s numbers when the charts can’t load, and offers another try', async () => {
  mockDashboard('OWNER')
  vi.mocked(getDailySales).mockRejectedValueOnce(new Error('offline'))
  renderWorkspace(<DashboardPage />, 'OWNER', '/dashboard')
  expect(await screen.findByText('The sales charts didn’t load.')).toBeInTheDocument()
  expect(screen.getByText('₱170.00')).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
  expect(await screen.findByRole('region', { name: 'Best sellers' })).toBeInTheDocument()
})

function renderProducts(role: UserRole, route = '/products') {
  const hidden = { ...products[1], id: 3, name: 'Old Soap', sku: 'OLD', active: false }
  const state = productsState([...products, hidden])
  renderWorkspace(<ProductsPage {...state} />, role, route)
  return { state, content: within(screen.getByRole('main')) }
}

it('finds products by name, code, category and low stock', () => {
  const { content } = renderProducts('OWNER')
  const names = () =>
    content.queryAllByRole('article').map((card) => card.getAttribute('aria-label'))
  expect(names()).toEqual(['Milk', 'Rice'])
  const search = content.getByRole('searchbox', { name: 'Search products' })
  fireEvent.change(search, { target: { value: '  rice-02  ' } })
  expect(names()).toEqual(['Rice'])
  fireEvent.change(search, { target: { value: '' } })
  fireEvent.click(content.getByRole('button', { name: 'Low stock (1)' }))
  expect(names()).toEqual(['Milk'])
  fireEvent.click(content.getByRole('button', { name: 'Staples' }))
  expect(names()).toEqual(['Rice'])
  fireEvent.click(content.getByRole('button', { name: 'Not for sale (1)' }))
  expect(names()).toEqual(['Old Soap'])
})

it('opens on what is running low when a link asks for it', () => {
  const { content } = renderProducts('STAFF', '/products?show=low')
  expect(content.getAllByRole('article')).toHaveLength(1)
})

it('lets staff look and receive, and leaves the rest to owners', () => {
  const { content } = renderProducts('STAFF')
  expect(content.getByRole('link', { name: 'Receive Milk' })).toHaveAttribute(
    'href',
    '/receiving?products=1',
  )
  expect(content.queryByRole('link', { name: 'Correct Milk' })).not.toBeInTheDocument()
  expect(content.queryByRole('button', { name: 'Edit Milk' })).not.toBeInTheDocument()
  expect(content.queryByRole('button', { name: 'Add product' })).not.toBeInTheDocument()
  expect(content.queryByRole('button', { name: /Not for sale/ })).not.toBeInTheDocument()
  cleanup()

  const owner = renderProducts('OWNER').content
  expect(owner.getByRole('link', { name: 'Correct Milk' })).toHaveAttribute(
    'href',
    '/adjustments?products=1',
  )
})

it('adds, edits and stops selling a product', async () => {
  const { state, content } = renderProducts('OWNER')
  vi.mocked(createProduct).mockResolvedValue({} as never)
  vi.mocked(updateProduct).mockResolvedValue({} as never)

  fireEvent.click(content.getByRole('button', { name: 'Add product' }))
  const add = within(screen.getByRole('dialog', { name: 'Add product' }))
  for (const [label, value] of [
    ['Name', 'Suka'],
    ['Code', 'SUKA-1'],
    ['Selling price (₱)', '18.00'],
    ['Warn me at', '4'],
  ])
    fireEvent.change(add.getByLabelText(label), { target: { value } })
  fireEvent.click(add.getByRole('button', { name: 'Add product' }))
  await waitFor(() => expect(state.reload).toHaveBeenCalledTimes(1))
  expect(createProduct).toHaveBeenCalledWith({
    name: 'Suka',
    sku: 'SUKA-1',
    category: null,
    sellingPrice: '18.00',
    reorderLevel: 4,
  })

  fireEvent.click(content.getByRole('button', { name: 'Edit Milk' }))
  const edit = within(screen.getByRole('dialog', { name: 'Edit product' }))
  expect(edit.getByLabelText('Name')).toHaveValue('Milk')
  fireEvent.click(edit.getByRole('button', { name: 'Stop selling' }))
  expect(updateProduct).not.toHaveBeenCalled()
  fireEvent.click(
    within(screen.getByRole('dialog', { name: 'Stop selling Milk?' })).getByRole(
      'button',
      { name: 'Stop selling' },
    ),
  )
  await waitFor(() => expect(updateProduct).toHaveBeenCalledWith(1, { active: false }))
})

it('preserves setup password matching, the owner payload, and the sign-in destination', async () => {
  vi.mocked(createInitialOwner).mockResolvedValue({
    id: 1,
    name: 'Alex',
    email: 'alex@test.local',
    role: 'OWNER',
    active: true,
  })
  renderWithRouter(
    <Routes>
      <Route path="/setup" element={<SetupPage />} />
      <Route path="/login" element={<h1>Sign in destination</h1>} />
    </Routes>,
    '/setup',
  )
  fireEvent.change(screen.getByLabelText('Owner name'), {
    target: { value: 'Alex' },
  })
  fireEvent.change(screen.getByLabelText('Email'), {
    target: { value: 'alex@test.local' },
  })
  fireEvent.change(screen.getByLabelText('Password'), {
    target: { value: 'test-password' },
  })
  fireEvent.change(screen.getByLabelText('Confirm password'), {
    target: { value: 'different-password' },
  })
  fireEvent.click(screen.getByRole('button', { name: 'Create Owner Account' }))
  expect(screen.getByRole('alert')).toHaveTextContent('Passwords do not match.')
  expect(createInitialOwner).not.toHaveBeenCalled()
  fireEvent.change(screen.getByLabelText('Confirm password'), {
    target: { value: 'test-password' },
  })
  fireEvent.click(screen.getByRole('button', { name: 'Create Owner Account' }))
  await waitFor(() =>
    expect(createInitialOwner).toHaveBeenCalledExactlyOnceWith({
      name: 'Alex',
      email: 'alex@test.local',
      password: 'test-password',
    }),
  )
  expect(
    await screen.findByRole('heading', { name: 'Sign in destination' }),
  ).toBeInTheDocument()
})
