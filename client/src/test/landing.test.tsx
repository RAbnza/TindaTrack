import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { DAY, START_STOCK, stockAfter } from '../features/landing/day'
import { LandingPage } from '../pages/LandingPage'
import { renderWithRouter } from './test-utils'

describe('LandingPage', () => {
  it('introduces TindaTrack and links every sign-in action to /login', () => {
    renderWithRouter(<LandingPage />)

    expect(
      screen.getByRole('heading', { level: 1, name: /know what’s on the shelf/i }),
    ).toBeInTheDocument()

    const links = screen.getAllByRole('link', { name: /^sign in/i })
    expect(links.length).toBeGreaterThan(0)
    for (const link of links) {
      expect(link).toHaveAttribute('href', '/login')
    }
  })

  it('leads from the main button to both demo accounts', () => {
    const { container } = renderWithRouter(<LandingPage />)

    const target = screen
      .getByRole('link', { name: 'Try the demo' })
      .getAttribute('href')
    const demo = container.querySelector<HTMLElement>(target!)!

    expect(within(demo).getByRole('heading', { name: 'Owner' })).toBeInTheDocument()
    expect(within(demo).getByText('abainzarendel11@gmail.com')).toBeInTheDocument()
    expect(within(demo).getByRole('heading', { name: 'Staff' })).toBeInTheDocument()
    expect(within(demo).getByText('staff01@gmail.com')).toBeInTheDocument()
  })

  it('copies a demo login and says so', async () => {
    const user = userEvent.setup()
    renderWithRouter(<LandingPage />)

    await user.click(screen.getByRole('button', { name: 'Copy Staff password' }))

    expect(await navigator.clipboard.readText()).toBe('staff012345')
    expect(screen.getByText('Staff password copied')).toBeInTheDocument()
  })

  it('says when copying is blocked', async () => {
    const user = userEvent.setup()
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('denied'))
    renderWithRouter(<LandingPage />)

    await user.click(screen.getByRole('button', { name: 'Copy Owner email' }))

    await waitFor(() =>
      expect(screen.getByText(/couldn’t copy the Owner email/i)).toBeInTheDocument(),
    )
  })

  it('draws exactly the bottles left at closing', () => {
    const { container } = renderWithRouter(<LandingPage />)

    expect(START_STOCK).toBe(6)
    expect(DAY.map((_, i) => stockAfter(i + 1))).toEqual([18, 15, 14, 14])
    expect(
      container.querySelectorAll('[data-bottle]:not([data-gone])'),
    ).toHaveLength(14)
    expect(container.querySelector('[data-count]')).toHaveTextContent('14')
  })
})
