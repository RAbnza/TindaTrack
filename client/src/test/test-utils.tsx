import { render } from '@testing-library/react'
import type { ReactElement } from 'react'
import { MemoryRouter } from 'react-router-dom'
import { vi } from 'vitest'
import { ToastProvider } from '../components/ui/ToastProvider'
import type { Product } from '../types/product'

export function renderWithRouter(ui: ReactElement, route = '/') {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <ToastProvider>{ui}</ToastProvider>
    </MemoryRouter>,
  )
}

/** A window wide enough for the till to sit beside the products. */
export function useWideWindow() {
  vi.spyOn(window, 'matchMedia').mockImplementation(
    (query) =>
      ({
        matches: true,
        media: query,
        addEventListener: () => {},
        removeEventListener: () => {},
      }) as unknown as MediaQueryList,
  )
}

export function makeProduct(changes: Partial<Product> = {}): Product {
  return {
    id: 1,
    sku: 'COLA-1L',
    name: 'Cola 1L',
    category: 'Drinks',
    sellingPrice: '45.00',
    reorderLevel: 2,
    active: true,
    currentStock: 10,
    lowStock: false,
    ...changes,
  }
}

/** What the pages get from useProducts. */
export const productsState = (products: Product[]) => ({
  products,
  isLoading: false,
  error: null,
  reload: vi.fn().mockResolvedValue(undefined),
})
