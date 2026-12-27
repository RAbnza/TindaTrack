import { beforeEach, expect, it, vi } from 'vitest'
import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ApiError } from '../api/api'
import { ReceiveStockPage } from '../pages/ReceiveStockPage'
import {
  makeProduct,
  productsState,
  renderWithRouter,
  useWideWindow,
} from './test-utils'

const mocks = vi.hoisted(() => ({ createStockReceipt: vi.fn() }))
vi.mock('../api/stock-receipts.api', () => mocks)
vi.mock('../features/receiving/useSuppliers', () => ({
  useSuppliers: () => ({
    suppliers: [{ id: 7, name: 'Test Supplier' }],
    isLoading: false,
    error: null,
    reload: vi.fn(),
  }),
}))

const products = Array.from({ length: 90 }, (_, i) =>
  makeProduct({
    id: i + 1,
    sku: `P-${i + 1}`,
    name: `Product ${String(i + 1).padStart(3, '0')}`,
    currentStock: 0,
    lowStock: true,
  }),
)
const till = () =>
  within(screen.getByRole('complementary', { name: 'This delivery' }))
const tile = (name: string) =>
  screen.getByRole('button', { name: new RegExp(`^Add ${name}`) })
const record = () => till().getByRole('button', { name: 'Record delivery' })

beforeEach(() => {
  mocks.createStockReceipt.mockReset().mockResolvedValue({ id: 51 })
  useWideWindow()
})

it('records the supplier, receipt number, quantities and costs', async () => {
  const user = userEvent.setup()
  const state = productsState(products)
  renderWithRouter(<ReceiveStockPage {...state} />)
  await user.selectOptions(till().getByLabelText('Delivered by'), '7')
  await user.type(till().getByLabelText('Receipt no.'), ' DR-1001 ')
  await user.click(tile('Product 001'))
  await user.click(tile('Product 001'))
  // The cost sits beside the quantity, with nothing to open first.
  await user.type(till().getByLabelText('Product 001 Cost each'), '52.50')
  expect(till().getAllByText('₱105.00')).toHaveLength(2)
  await user.click(record())
  await waitFor(() =>
    expect(mocks.createStockReceipt).toHaveBeenCalledWith({
      supplierId: 7,
      referenceNo: 'DR-1001',
      items: [{ productId: 1, quantity: 2, unitCost: '52.50' }],
    }),
  )
  expect(state.reload).toHaveBeenCalledTimes(1)
  expect(
    await screen.findByText('Delivery recorded. 2 items added to the shelf.'),
  ).toBeInTheDocument()
})

it('says what is missing and records nothing until it is all there', async () => {
  const user = userEvent.setup()
  renderWithRouter(<ReceiveStockPage {...productsState(products)} />)
  expect(record()).toBeDisabled()
  await user.click(tile('Product 001'))
  await user.click(record())
  expect(till().getByText('Choose who delivered it.')).toBeInTheDocument()
  await user.selectOptions(till().getByLabelText('Delivered by'), '7')
  await user.click(record())
  expect(till().getByText('Type what each Product 001 cost.')).toBeInTheDocument()
  const cost = till().getByLabelText('Product 001 Cost each')
  expect(cost).toHaveFocus()
  await user.type(cost, '12.345')
  expect(till().getByText('Type the cost as pesos, like 52.50.')).toBeInTheDocument()
  await user.click(record())
  expect(mocks.createStockReceipt).not.toHaveBeenCalled()
})

it('checks and records every item of a big delivery', async () => {
  const user = userEvent.setup()
  renderWithRouter(<ReceiveStockPage {...productsState(products)} />)
  await user.selectOptions(till().getByLabelText('Delivered by'), '7')
  // Long lists show a part first, then more on request.
  expect(screen.queryByText('Product 070')).not.toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Show more products' }))
  for (const product of products.slice(40, 70)) fireEvent.click(tile(product.name))
  const costs = till().getAllByLabelText(/Cost each$/)
  expect(costs).toHaveLength(30)
  for (const cost of costs.slice(0, 29))
    fireEvent.change(cost, { target: { value: '0' } })
  fireEvent.click(record())
  expect(mocks.createStockReceipt).not.toHaveBeenCalled()
  fireEvent.change(costs[29], { target: { value: '52.50' } })
  fireEvent.change(till().getByLabelText('Product 070 quantity'), {
    target: { value: '25' },
  })
  fireEvent.click(record())
  await waitFor(() => expect(mocks.createStockReceipt).toHaveBeenCalledTimes(1))
  const { items } = mocks.createStockReceipt.mock.calls[0][0]
  expect(items).toHaveLength(30)
  expect(items[0]).toEqual({ productId: 41, quantity: 1, unitCost: '0' })
  expect(items[29]).toEqual({ productId: 70, quantity: 25, unitCost: '52.50' })
}, 15000)

it('starts with the products a link asked for, next to unfinished work', async () => {
  const user = userEvent.setup()
  const page = <ReceiveStockPage {...productsState(products)} />
  const first = renderWithRouter(page)
  await user.click(tile('Product 003'))
  await user.click(tile('Product 003'))
  first.unmount()

  renderWithRouter(page, '/receiving?products=3,8,abc,8')
  expect(till().getAllByRole('listitem')).toHaveLength(2)
  expect(till().getByLabelText('Product 003 quantity')).toHaveValue(2)
  expect(till().getByLabelText('Product 008 quantity')).toHaveValue(1)
})

it('keeps the delivery when recording fails', async () => {
  const user = userEvent.setup()
  mocks.createStockReceipt.mockRejectedValue(new ApiError('Supplier not found.', 404))
  renderWithRouter(<ReceiveStockPage {...productsState(products)} />)
  await user.selectOptions(till().getByLabelText('Delivered by'), '7')
  await user.click(tile('Product 001'))
  await user.type(till().getByLabelText('Product 001 Cost each'), '10')
  await user.click(record())
  expect(await till().findByText('Supplier not found.')).toBeInTheDocument()
  expect(till().getByLabelText('Product 001 Cost each')).toHaveValue('10')
  expect(till().getByLabelText('Delivered by')).toHaveValue('7')
})
