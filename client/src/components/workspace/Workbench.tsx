import { useEffect, useSyncExternalStore, type ReactNode } from 'react'
import { PageContainer } from '../layout/PageContainer'
import { PanelSheet } from '../layout/PanelSheet'

const WIDE = 1024

function subscribe(callback: () => void) {
  const media = window.matchMedia(`(min-width: ${WIDE}px)`)
  media.addEventListener('change', callback)
  return () => media.removeEventListener('change', callback)
}

type WorkbenchProps = {
  /** The page: a heading and the products to tap. */
  children: ReactNode
  panelTitle: string
  panel: ReactNode
  /** What the bar at the bottom of a small screen says. */
  bar: ReactNode
  open: boolean
  onOpenChange: (open: boolean) => void
}

/**
 * Products on the left, the till on the right. Small screens have no room for
 * both, so a bar at the bottom opens the till instead.
 */
export function Workbench({
  children,
  panelTitle,
  panel,
  bar,
  open,
  onOpenChange,
}: WorkbenchProps) {
  const wide = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(`(min-width: ${WIDE}px)`).matches,
    () => false,
  )
  // Growing the window past the sheet shouldn't reopen it when it shrinks back.
  useEffect(() => {
    if (wide && open) onOpenChange(false)
  }, [wide, open, onOpenChange])

  return (
    <div className="workbench">
      <PageContainer>{children}</PageContainer>
      {wide ? (
        <aside className="till" aria-label={panelTitle}>
          <div className="receipt-shadow">
            <div className="receipt-paper">
              <h2 className="sign text-xl">{panelTitle}</h2>
              {panel}
            </div>
          </div>
        </aside>
      ) : (
        <>
          <button
            type="button"
            className="till-bar"
            aria-haspopup="dialog"
            onClick={() => onOpenChange(true)}
          >
            {bar}
          </button>
          <PanelSheet
            open={open}
            title={panelTitle}
            side="bottom"
            onClose={() => onOpenChange(false)}
          >
            {panel}
          </PanelSheet>
        </>
      )}
    </div>
  )
}
