import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ApiError } from '../api/api'
import { changeFrom, handyAmounts } from '../features/sales/change'
import { NewSalePage } from '../pages/NewSalePage'
import {
  makeProduct,
  productsState,
  renderWithRouter,
  useWideWindow,
} from './test-utils'

const mocks = vi.hoisted(() => ({ createSale: vi.fn() }))
vi.mock('../api/sales.api', () => mocks)

const cola = makeProduct({ id: 11 })
const sardines = makeProduct({
  id: 12,
  name: 'Sardinas',
  sku: 'SARD-155',
  category: 'Canned goods',
  sellingPrice: '28.00',
  currentStock: 3,
})
const recorded = {
  id: 91,
  recordedBy: 4,
  recordedByName: 'Server Cashier',
  paymentMethod: 'CASH',
  totalAmount: '99.99',
  createdAt: '2026-10-02T01:30:00.000Z',
  items: [
    {
      productId: 11,
      productName: 'Server Snapshot Cola',
      quantity: 1,
      unitPrice: '99.99',
      lineTotal: '99.99',
    },
  ],
}

const tile = (name: string) =>
  screen.getByRole('button', { name: new RegExp(`^Add ${name}`) })
const till = () => within(screen.getByRole('complementary', { name: 'This sale' }))
const record = () => till().getByRole('button', { name: 'Record sale' })

beforeEach(() => {
  mocks.createSale.mockReset().mockResolvedValue(recorded)
  useWideWindow()
})

describe('selling', () => {
  it('adds one more with each tap and sends only products, quantities and payment', async () => {
    const user = userEvent.setup()
    const state = productsState([cola, sardines])
    renderWithRouter(<NewSalePage {...state} />)

    await user.click(tile('Cola'))
    await user.click(tile('Cola'))
    await user.click(tile('Sardinas'))
    expect(tile('Cola')).toHaveTextContent('×2')
    expect(till().getByText('₱118.00')).toBeInTheDocument()

    await user.click(till().getByRole('button', { name: 'GCash' }))
    await user.click(record())
    await waitFor(() => expect(mocks.createSale).toHaveBeenCalledTimes(1))
    // The server works out every price, so none may be sent.
    expect(mocks.createSale).toHaveBeenCalledWith({
      paymentMethod: 'GCASH',
      items: [
        { productId: 11, quantity: 2 },
        { productId: 12, quantity: 1 },
      ],
    })
    // The receipt shows the server's name and price, not this page's.
    expect(await screen.findByText('Server Snapshot Cola')).toBeInTheDocument()
    expect(screen.getByText('Server Cashier')).toBeInTheDocument()
    expect(state.reload).toHaveBeenCalledTimes(1)
    expect(till().getByText('Tap a product to add it here.')).toBeInTheDocument()
  })

  it('edits and removes items right in the till', async () => {
    const user = userEvent.setup()
    renderWithRouter(<NewSalePage {...productsState([cola, sardines])} />)
    await user.click(tile('Cola'))
    await user.click(tile('Sardinas'))

    await user.click(till().getByRole('button', { name: 'Increase Cola 1L quantity' }))
    const quantity = till().getByLabelText('Cola 1L quantity')
    expect(quantity).toHaveValue(2)
    await user.clear(quantity)
    await user.type(quantity, '4')
    expect(tile('Cola')).toHaveTextContent('×4')
    await user.click(till().getByRole('button', { name: 'Remove Sardinas' }))

    await user.click(till().getByRole('button', { name: 'Maya' }))
    await user.click(record())
    await waitFor(() =>
      expect(mocks.createSale).toHaveBeenCalledWith({
        paymentMethod: 'MAYA',
        items: [{ productId: 11, quantity: 4 }],
      }),
    )
  })

  it('never sells more than there is', async () => {
    const user = userEvent.setup()
    renderWithRouter(
      <NewSalePage
        {...productsState([sardines, { ...cola, currentStock: 0, lowStock: true }])}
      />,
    )
    expect(tile('Cola')).toBeDisabled()
    for (let i = 0; i < 5; i++) await user.click(tile('Sardinas'))
    expect(tile('Sardinas')).toHaveTextContent('All 3 added')
    expect(till().getByLabelText('Sardinas quantity')).toHaveValue(3)

    fireEvent.change(till().getByLabelText('Sardinas quantity'), {
      target: { value: '4' },
    })
    expect(till().getByText('Only 3 left.')).toBeInTheDocument()
    await user.click(till().getByRole('button', { name: 'Cash' }))
    await user.click(record())
    expect(mocks.createSale).not.toHaveBeenCalled()
    expect(till().getByText('Fix the item marked in red first.')).toBeInTheDocument()
  })

  it('asks how the customer is paying before recording', async () => {
    const user = userEvent.setup()
    renderWithRouter(<NewSalePage {...productsState([cola])} />)
    expect(record()).toBeDisabled()
    await user.click(tile('Cola'))
    await user.click(record())
    expect(mocks.createSale).not.toHaveBeenCalled()
    expect(till().getByRole('alert')).toHaveTextContent(
      'Choose how the customer is paying.',
    )
  })

  it('keeps the sale and refreshes the stock when the server says no', async () => {
    const user = userEvent.setup()
    mocks.createSale.mockRejectedValue(new ApiError('Not enough Cola 1L.', 400))
    const state = productsState([cola])
    const { rerender } = renderWithRouter(<NewSalePage {...state} />)
    await user.click(tile('Cola'))
    await user.click(till().getByRole('button', { name: 'Cash' }))
    await user.click(record())
    expect(await till().findByText('Not enough Cola 1L.')).toBeInTheDocument()
    expect(state.reload).toHaveBeenCalledTimes(1)
    expect(till().getByLabelText('Cola 1L quantity')).toHaveValue(1)
    rerender(<p>left</p>)
  })

  it('finds products by name, code and category, and keeps what was picked', async () => {
    const user = userEvent.setup()
    renderWithRouter(<NewSalePage {...productsState([cola, sardines])} />)
    await user.click(tile('Cola'))
    await user.type(screen.getByRole('searchbox'), 'sard-155')
    expect(screen.queryByRole('button', { name: /^Add Cola/ })).not.toBeInTheDocument()
    await user.click(tile('Sardinas'))
    await user.clear(screen.getByRole('searchbox'))
    await user.click(screen.getByRole('button', { name: 'Drinks' }))
    expect(screen.queryByRole('button', { name: /^Add Sard/ })).not.toBeInTheDocument()
    expect(till().getAllByRole('listitem')).toHaveLength(2)
  })

  it('keeps an unfinished sale when the page is left', async () => {
    const user = userEvent.setup()
    const page = <NewSalePage {...productsState([cola])} />
    const first = renderWithRouter(page)
    await user.click(tile('Cola'))
    await user.click(tile('Cola'))
    await user.click(till().getByRole('button', { name: 'Cash' }))
    first.unmount()

    renderWithRouter(page)
    expect(tile('Cola')).toHaveTextContent('×2')
    expect(till().getByRole('button', { name: 'Cash' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })
})

describe('cash', () => {
  it('works out the change, from the total the server recorded', async () => {
    const user = userEvent.setup()
    renderWithRouter(<NewSalePage {...productsState([cola])} />)
    await user.click(tile('Cola'))
    expect(till().queryByLabelText('Cash received')).not.toBeInTheDocument()
    await user.click(till().getByRole('button', { name: 'Cash' }))
    const received = till().getByLabelText('Cash received')
    await user.type(received, '40')
    expect(till().getByText('₱5.00')).toBeInTheDocument()
    expect(till().getByText(/Still short/)).toBeInTheDocument()
    await user.click(till().getByRole('button', { name: '₱100' }))
    expect(till().getByText('₱55.00')).toBeInTheDocument()

    await user.click(record())
    // ₱100 less the server's ₱99.99.
    expect(await screen.findByText('₱0.01')).toBeInTheDocument()
    expect(mocks.createSale.mock.calls[0][0]).not.toHaveProperty('received')
  })

  it.each([
    ['', 45, null],
    ['abc', 45, null],
    ['100', 45, 55],
    ['₱1,000.50', 999.9, 0.6],
    ['20', 45, -25],
  ])('%s for %d leaves %s', (received, total, change) => {
    expect(changeFrom(received, total)).toBe(change)
  })

  it('suggests notes that cover the total', () => {
    expect(handyAmounts(243)).toEqual([250, 300, 500])
    expect(handyAmounts(9)).toEqual([20, 50, 100])
  })
})

it('prints the receipt', async () => {
  const user = userEvent.setup()
  const print = vi.spyOn(window, 'print').mockImplementation(() => undefined)
  renderWithRouter(<NewSalePage {...productsState([cola])} />)
  await user.click(tile('Cola'))
  await user.click(till().getByRole('button', { name: 'Cash' }))
  await user.click(record())
  await user.click(await screen.findByRole('button', { name: 'Print receipt' }))
  expect(print).toHaveBeenCalledTimes(1)
  print.mockRestore()
})

it('opens the till from the bar at the bottom of a small screen', async () => {
  vi.mocked(window.matchMedia).mockRestore()
  const user = userEvent.setup()
  renderWithRouter(<NewSalePage {...productsState([cola])} />)
  await user.click(tile('Cola'))
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: /1 item.*₱45\.00.*Pay/ }))
  const sheet = within(screen.getByRole('dialog', { name: 'This sale' }))
  await user.click(sheet.getByRole('button', { name: 'Cash' }))
  await user.click(sheet.getByRole('button', { name: 'Record sale' }))
  expect(await screen.findByText(/^Sale recorded/)).toBeInTheDocument()
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
})
