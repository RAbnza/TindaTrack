import { beforeEach, describe, expect, it, vi } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AuditHistoryPage } from '../pages/AuditHistoryPage'
import { DailySalesPage } from '../pages/DailySalesPage'
import { renderWithRouter } from './test-utils'
import type { DailySalesReport } from '../types/report'

const mocks = vi.hoisted(() => ({
  browseAudit: vi.fn(),
  browseMovements: vi.fn(),
  browseDailySales: vi.fn(),
  getDailySales: vi.fn(),
}))
vi.mock('../api/workspace.api', () => mocks)
vi.mock('../api/reports.api', () => ({ getDailySales: mocks.getDailySales }))

const meta = (total: number, page = 1, pageSize = 25) => ({
  total,
  page,
  pageSize,
  totalPages: Math.max(1, Math.ceil(total / pageSize)),
})
const completeReport: DailySalesReport = {
  date: '2026-10-01',
  saleCount: 120,
  totalSalesAmount: '3000',
  sales: Array.from({ length: 120 }, (_, i) => ({
    id: i + 1,
    createdAt: '2026-10-01T01:00:00Z',
    recordedBy: { id: 1, name: 'Owner' },
    paymentMethod: 'CASH',
    totalAmount: '25',
    items: [
      {
        productId: 1,
        productName: 'Historical product',
        quantity: 1,
        unitPrice: '25',
        lineTotal: '25',
      },
    ],
  })),
}
beforeEach(() => {
  Object.values(mocks).forEach((mock) => mock.mockReset())
  mocks.browseDailySales.mockImplementation(
    async (q: { page: number; pageSize: number }) => ({
      ...completeReport,
      sales: completeReport.sales.slice((q.page - 1) * q.pageSize, q.page * q.pageSize),
      pagination: meta(120, q.page, q.pageSize),
    }),
  )
  mocks.getDailySales.mockResolvedValue(completeReport)
})

describe('paginated history and full-day export', () => {
  it('sends page and filter changes to audit queries and retains unknown evidence', async () => {
    const user = userEvent.setup()
    mocks.browseAudit.mockImplementation(
      async (q: { page: number; pageSize: number; search: string }) => ({
        items: [
          {
            id: q.page,
            action: 'FUTURE_ACTION',
            createdAt: '2026-10-01T01:00:00Z',
            entityType: 'Product',
            entityId: 9,
            actor: { id: 1, name: `Actor page ${q.page}`, role: 'OWNER' },
            metadata: { customValue: 'Preserved evidence' },
          },
        ],
        pagination: meta(120, q.page, q.pageSize),
      }),
    )
    renderWithRouter(<AuditHistoryPage />)
    await screen.findByText('Actor page 1')
    await user.click(screen.getByRole('button', { name: 'Audit history next page' }))
    await screen.findByText('Actor page 2')
    await user.type(screen.getByLabelText('Search actor, action, or entity'), 'Owner')
    await waitFor(() =>
      expect(mocks.browseAudit).toHaveBeenLastCalledWith(
        expect.objectContaining({ page: 1, search: 'Owner' }),
        expect.any(AbortSignal),
      ),
    )
    await screen.findByText('Actor page 1')
    await user.click(screen.getByText('View evidence'))
    expect(screen.getByText('Preserved evidence')).toBeVisible()
  })
  it('prints and exports the complete report while screen rows remain paginated', async () => {
    const user = userEvent.setup()
    const print = vi.spyOn(window, 'print').mockImplementation(() => {
      expect(document.querySelectorAll('.daily-sales-print-sale')).toHaveLength(120)
      expect(
        document.querySelector('.daily-sales-print-document')?.textContent,
      ).toContain('Historical product')
    })
    const createUrl = vi.fn().mockReturnValue('blob:test')
    Object.defineProperty(URL, 'createObjectURL', {
      configurable: true,
      value: createUrl,
    })
    Object.defineProperty(URL, 'revokeObjectURL', { configurable: true, value: vi.fn() })
    const click = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => {})
    renderWithRouter(<DailySalesPage />)
    await screen.findByText('Sale #1')
    expect(screen.getByText('₱3,000.00')).toBeInTheDocument()
    expect(screen.queryByText('Sale #26')).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Daily sales next page' }))
    await screen.findByText('Sale #26')
    await user.click(screen.getByRole('button', { name: 'Print / Save PDF' }))
    await waitFor(() => expect(print).toHaveBeenCalledTimes(1))
    await user.click(screen.getByRole('button', { name: 'Export CSV' }))
    await waitFor(() => expect(createUrl).toHaveBeenCalledTimes(1))
    const csv = await new Promise<string>((resolve) => {
      const reader = new FileReader()
      reader.onload = () => resolve(String(reader.result))
      reader.readAsText(createUrl.mock.calls[0][0] as Blob)
    })
    expect(csv.split('\r\n')).toHaveLength(121)
    expect(csv).toContain(
      '120,2026-10-01T01:00:00Z,CASH,Owner,Historical product,1,25,25,25',
    )
    expect(mocks.getDailySales).toHaveBeenCalledTimes(2)
    print.mockRestore()
    click.mockRestore()
  })
})
