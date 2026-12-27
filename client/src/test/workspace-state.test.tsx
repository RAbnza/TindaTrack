import { useState } from 'react'
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { AuthProvider } from '../auth/AuthContext'
import { clearStoredAuthSession } from '../auth/auth-storage'
import { useAuth } from '../auth/useAuth'
import { NewSalePage } from '../pages/NewSalePage'
import { usePagedQuery } from '../features/workspace/usePagedQuery'
import { makeProduct, productsState, renderWithRouter } from './test-utils'

it('ignores a late response after a newer search finishes', async () => {
  const pending = new Map<string, (value: string) => void>()
  const read = vi.fn<(query: string, signal: AbortSignal) => Promise<string>>(
    (query) => new Promise<string>((resolve) => pending.set(query, resolve)),
  )
  function Harness() {
    const [query, setQuery] = useState('first')
    const { data, isLoading } = usePagedQuery(read, query)
    return (
      <>
        <input
          aria-label="Query"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <p>{isLoading ? 'Loading' : data}</p>
      </>
    )
  }
  render(<Harness />)
  await waitFor(() => expect(read).toHaveBeenCalledTimes(1))
  const firstSignal = read.mock.calls[0][1]
  fireEvent.change(screen.getByLabelText('Query'), {
    target: { value: 'second' },
  })
  expect(firstSignal.aborted).toBe(true)
  await waitFor(() => expect(read).toHaveBeenCalledTimes(2))
  await act(async () => pending.get('second')!('New results'))
  expect(screen.getByText('New results')).toBeInTheDocument()
  await act(async () => pending.get('first')!('Old results'))
  expect(screen.queryByText('Old results')).not.toBeInTheDocument()
})

it('moves the one till between the side and a sheet as the window changes', async () => {
  let wide = true
  const listeners = new Set<() => void>()
  vi.spyOn(window, 'matchMedia').mockImplementation(
    (query) =>
      ({
        get matches() {
          return wide
        },
        media: query,
        addEventListener: (_: string, listener: () => void) => listeners.add(listener),
        removeEventListener: (_: string, listener: () => void) =>
          listeners.delete(listener),
      }) as unknown as MediaQueryList,
  )
  renderWithRouter(<NewSalePage {...productsState([makeProduct()])} />)
  fireEvent.click(screen.getByRole('button', { name: /^Add Cola/ }))
  const side = within(screen.getByRole('complementary', { name: 'This sale' }))
  expect(
    within(side.getByRole('group', { name: 'How are they paying?' }))
      .getAllByRole('button')
      .map((button) => button.textContent),
  ).toEqual(['Cash', 'GCash', 'Maya'])
  fireEvent.click(side.getByRole('button', { name: 'GCash' }))

  act(() => {
    wide = false
    listeners.forEach((listener) => listener())
  })
  expect(screen.queryByRole('complementary')).not.toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: /Pay/ }))
  const sheet = within(screen.getByRole('dialog', { name: 'This sale' }))
  expect(sheet.getByLabelText('Cola 1L quantity')).toHaveValue(1)
  expect(sheet.getByRole('button', { name: 'GCash' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  expect(screen.getAllByRole('button', { name: 'Record sale' })).toHaveLength(1)
})

it('forgets unfinished work on sign-out only', () => {
  sessionStorage.setItem('tindatrack.auth', 'session')
  sessionStorage.setItem('tindatrack.draft.1.sale', '{}')
  function SignOut() {
    const { logout } = useAuth()
    return <button onClick={logout}>Sign out</button>
  }
  render(
    <AuthProvider>
      <SignOut />
    </AuthProvider>,
  )
  // An expired session signs in again and carries on.
  act(() => clearStoredAuthSession())
  expect(sessionStorage.getItem('tindatrack.draft.1.sale')).toBe('{}')
  fireEvent.click(screen.getByRole('button', { name: 'Sign out' }))
  expect(sessionStorage.getItem('tindatrack.draft.1.sale')).toBeNull()
})
