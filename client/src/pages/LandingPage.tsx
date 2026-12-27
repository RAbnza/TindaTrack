import '@fontsource-variable/archivo/wdth.css'
import { useEffect, useLayoutEffect, useRef } from 'react'
import { ClosingShutter } from '../features/landing/ClosingShutter'
import { DayStory } from '../features/landing/DayStory'
import { DemoAccounts } from '../features/landing/DemoAccounts'
import { MOTION_QUERY } from '../features/landing/motion-query'
import { Storefront } from '../features/landing/Storefront'
import '../features/landing/landing.css'

export function LandingPage() {
  const page = useRef<HTMLDivElement>(null)

  // Close the shutter before the first paint, so the store isn't seen open
  // first.
  useLayoutEffect(() => {
    if (window.matchMedia(MOTION_QUERY).matches) {
      page.current?.setAttribute('data-waiting', '')
    }
  }, [])

  useEffect(() => {
    const root = page.current
    if (!root) return
    let stop: (() => void) | undefined
    let gone = false

    import('../features/landing/landing-motion')
      .then(({ startLandingMotion }) => {
        if (!gone) stop = startLandingMotion(root)
      })
      .catch(() => {
        // The page is complete without motion; just make sure the store opens.
        root.removeAttribute('data-waiting')
      })

    return () => {
      gone = true
      stop?.()
    }
  }, [])

  return (
    <div ref={page} className="lp">
      <main>
        <Storefront />
        <DayStory />
        <DemoAccounts />
      </main>
      <ClosingShutter />
    </div>
  )
}
