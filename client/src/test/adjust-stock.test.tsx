import { beforeEach, expect, it, vi } from 'vitest'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AdjustStockPage } from '../pages/AdjustStockPage'
import {
  makeProduct,
  productsState,
  renderWithRouter,
  useWideWindow,
} from './test-utils'

const mocks = vi.hoisted(() => ({
  createStockAdjustment: vi.fn(),
  refreshSelection: vi.fn(),
}))
vi.mock('../api/stock-adjustments.api', () => ({
  createStockAdjustment: mocks.createStockAdjustment,
}))
vi.mock('../api/workspace.api', () => ({ refreshSelection: mocks.refreshSelection }))

const soap = makeProduct({ id: 31, name: 'Bath Soap', sku: 'SOAP-001' })
const panel = () => within(screen.getByRole('complementary', { name: 'Correction' }))
const press = (name: string) =>
  userEvent.click(panel().getByRole('button', { name }))

function renderPage(route?: string) {
  const state = productsState([soap])
  renderWithRouter(<AdjustStockPage {...state} />, route)
  return state
}
async function chooseSoap() {
  await userEvent.click(screen.getByRole('button', { name: /^Choose Bath Soap/ }))
}
const confirm = () =>
  userEvent.click(
    within(screen.getByRole('dialog')).getByRole('button', { name: 'Yes, save it' }),
  )

beforeEach(() => {
  mocks.createStockAdjustment.mockReset().mockResolvedValue({ id: 71 })
  mocks.refreshSelection.mockReset().mockResolvedValue([soap])
  useWideWindow()
})

it('works out the difference from a count that found more', async () => {
  const state = renderPage()
  await chooseSoap()
  await press('Counted')
  await userEvent.type(panel().getByLabelText('How many are really on the shelf?'), '13')
  expect(panel().getByText('10 → 13')).toBeInTheDocument()
  expect(panel().getByText('3 more')).toBeInTheDocument()
  await press('Save correction')
  await waitFor(() =>
    expect(mocks.createStockAdjustment).toHaveBeenCalledWith({
      productId: 31,
      quantityDelta: 3,
      reason: 'Counted 13 on the shelf',
    }),
  )
  expect(state.reload).toHaveBeenCalledTimes(1)
})

it('confirms before taking stock off the record', async () => {
  renderPage()
  await chooseSoap()
  await press('Broken')
  await press('Increase How many')
  await userEvent.type(panel().getByLabelText('Note (optional)'), 'fell off the shelf')
  expect(panel().getByText('10 → 8')).toBeInTheDocument()
  await press('Save correction')
  const dialog = within(screen.getByRole('dialog'))
  expect(
    dialog.getByText(
      'Bath Soap goes from 10 to 8. Reason: Broken: fell off the shelf.',
    ),
  ).toBeInTheDocument()
  await userEvent.click(dialog.getByRole('button', { name: 'Go back' }))
  expect(mocks.createStockAdjustment).not.toHaveBeenCalled()

  await press('Save correction')
  await confirm()
  await waitFor(() =>
    expect(mocks.createStockAdjustment).toHaveBeenCalledWith({
      productId: 31,
      quantityDelta: -2,
      reason: 'Broken: fell off the shelf',
    }),
  )
})

it('says what is missing, and never goes below zero', async () => {
  renderPage()
  await chooseSoap()
  await press('Save correction')
  expect(panel().getByRole('alert')).toHaveTextContent('Choose what happened first.')
  await press('Expired')
  const quantity = panel().getByLabelText('How many')
  await userEvent.clear(quantity)
  await userEvent.type(quantity, '11')
  await press('Save correction')
  expect(panel().getByRole('alert')).toHaveTextContent('There are only 10 on record.')
  await press('Counted')
  await userEvent.type(panel().getByLabelText(/really on the shelf/), '10')
  await press('Save correction')
  expect(panel().getByRole('alert')).toHaveTextContent('nothing to correct')
  expect(mocks.createStockAdjustment).not.toHaveBeenCalled()
})

it('needs a written reason for Other, which can also add stock', async () => {
  renderPage()
  await chooseSoap()
  await press('Other')
  await press('Add stock')
  await press('Save correction')
  expect(panel().getByRole('alert')).toHaveTextContent('Write down what happened.')
  await userEvent.type(
    panel().getByRole('textbox', { name: 'What happened?' }),
    'Customer returned one',
  )
  await press('Save correction')
  await waitFor(() =>
    expect(mocks.createStockAdjustment).toHaveBeenCalledWith({
      productId: 31,
      quantityDelta: 1,
      reason: 'Customer returned one',
    }),
  )
})

it('asks for a new count if the stock changed in the meantime', async () => {
  mocks.refreshSelection.mockResolvedValue([{ ...soap, currentStock: 9 }])
  const state = renderPage()
  await chooseSoap()
  await press('Counted')
  await userEvent.type(panel().getByLabelText(/really on the shelf/), '9')
  await press('Save correction')
  expect(await panel().findByRole('alert')).toHaveTextContent('count again')
  expect(state.reload).toHaveBeenCalledTimes(1)
  expect(mocks.createStockAdjustment).not.toHaveBeenCalled()
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
})

it('opens with the product a link asked for', () => {
  renderPage('/adjustments?products=31')
  expect(panel().getByRole('heading', { name: 'Bath Soap' })).toBeInTheDocument()
})
