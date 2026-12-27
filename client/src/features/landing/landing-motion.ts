/*
 * Everything that moves on the landing page. LandingPage loads this file after
 * the page is on screen, so anime.js never reaches the signed-in app.
 *
 * The page without this file is the finished picture. Nothing here loops, and
 * the returned function puts every element back.
 */
import { animate, createScope, createTimeline, onScroll, stagger, steps } from 'animejs'
import { CLOSING_STOCK, START_STOCK, stockAfter } from './day'
import { MOTION_QUERY } from './motion-query'

const SKY = { dawn: '#f6bd9a', day: '#b5dcef', afternoon: '#f2a65a', night: '#12213f' }

/** How closely scroll scenes follow the scroll. Lower glides more. */
const FOLLOW = 0.5

const all = (root: ParentNode, selector: string) => [
  ...root.querySelectorAll<HTMLElement>(selector),
]

/** Runs `build` again whenever `element` changes size. */
function rebuildOnResize(element: HTMLElement, build: () => () => void) {
  let undo = build()
  let size = `${element.offsetWidth}x${element.offsetHeight}`
  let frame = 0
  const observer = new ResizeObserver(() => {
    const next = `${element.offsetWidth}x${element.offsetHeight}`
    if (next === size) return
    size = next
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(() => {
      undo()
      undo = build()
    })
  })
  observer.observe(element)
  return () => {
    observer.disconnect()
    cancelAnimationFrame(frame)
    undo()
  }
}

/** The shutter rolls up, the goods settle, and the sign turns to Open. */
function openStore(root: HTMLElement) {
  const opening = createTimeline({ defaults: { ease: 'out(3)' } })
    .add('[data-shutter]', { y: ['0%', '-101%'], duration: 1000, ease: 'inOut(3)' }, 0)
    .add(
      all(root, '.lp-front [data-good]'),
      { y: [-18, 0], duration: 500, ease: 'outBounce', delay: stagger(18, { from: 'center' }) },
      350,
    )
    .add(
      '[data-sachets]',
      { y: ['-100%', '0%'], duration: 550, delay: stagger(35, { from: 'center' }) },
      350,
    )
    .add(
      '[data-sachets]',
      {
        rotate: [{ from: 0, to: 9 }, { to: -6 }, { to: 3 }, { to: -1 }, { to: 0 }],
        duration: 1500,
        ease: 'inOutSine',
        delay: stagger(35, { from: 'center' }),
      },
      500,
    )
    .add('[data-face="closed"]', { scaleX: [1, 0], duration: 140, ease: 'in(2)' }, 1050)
    .add('[data-face="open"]', { scaleX: [0, 1], duration: 220, ease: 'outBack' }, 1190)
  root.removeAttribute('data-waiting')
  return () => {
    opening.revert()
  }
}

/** Goods wobble when touched, sachets swing, and the cat flicks its tail. */
function playWithGoods(root: HTMLElement) {
  const busy = new Set<Element>()
  const touch = (event: PointerEvent) => {
    const target = (event.target as Element).closest?.('[data-good], [data-sachets], .store-cat')
    if (!target || busy.has(target)) return
    busy.add(target)
    const cat = target.matches('.store-cat')
    const reach = target.matches('[data-good]') ? 7 : 12
    animate(cat ? target.querySelector('[data-cat-tail]')! : target, {
      rotate: [{ to: reach }, { to: -reach * 0.7 }, { to: reach * 0.35 }, { to: 0 }],
      duration: cat ? 900 : 650,
      ease: 'inOutSine',
      onComplete: () => busy.delete(target),
    })
  }
  const store = root.querySelector<HTMLElement>('.lp-store')
  store?.addEventListener('pointerover', touch)
  store?.addEventListener('pointerdown', touch)
  return () => {
    store?.removeEventListener('pointerover', touch)
    store?.removeEventListener('pointerdown', touch)
  }
}

/**
 * The day, as one timeline as long as the section is tall: one unit is one
 * pixel of scroll, counted from when the section's top enters the window.
 */
function tellTheDay(day: HTMLElement, wide: boolean) {
  const stage = day.querySelector<HTMLElement>('[data-stage]')!
  const sun = day.querySelector<HTMLElement>('[data-sun]')!
  const count = day.querySelector<SVGTextElement>('[data-count]')!
  const receipt = day.querySelector('[data-receipt]')!
  const shards = day.querySelector('[data-shards]')!
  const bottles = [...day.querySelectorAll<SVGGElement>('[data-bottle]')]
  const tags = [...day.querySelectorAll<SVGGElement>('[data-tag]')]

  return rebuildOnResize(day, () => {
    const view = document.documentElement.clientHeight
    const length = day.offsetHeight
    const top = day.getBoundingClientRect().top

    // A moment plays while its text rises through this part of the window. On
    // phones the shelf covers the top, so it happens lower down.
    const from = wide ? 0.92 : 1
    const to = wide ? 0.58 : 0.8
    const moments = all(day, '[data-step]').map((step) => {
      const box = step.getBoundingClientRect()
      const middle = box.top - top + box.height / 2
      return { at: middle + view * (1 - from), for: view * (from - to) }
    })
    const [delivery, sale, breakage, closing] = moments

    /** When each bottle joins or leaves the shelf, for the count. */
    const changes: Array<[at: number, change: number]> = []

    const story = createTimeline({
      defaults: { ease: 'linear' },
      autoplay: onScroll({
        target: day,
        enter: { target: 'top', container: 'bottom' },
        leave: { target: 'bottom', container: 'bottom' },
        sync: FOLLOW,
      }),
      onUpdate: ({ currentTime }) => {
        const stock = changes.reduce(
          (total, [at, change]) => (currentTime >= at ? total + change : total),
          START_STOCK,
        )
        if (count.textContent !== String(stock)) count.textContent = String(stock)
      },
    })

    // Delivery: new bottles drop in, one after another.
    const arriving = bottles.slice(START_STOCK)
    const dropFor = delivery.for * 0.4
    arriving.forEach((bottle, i) => {
      const at = delivery.at + ((delivery.for - dropFor) * i) / (arriving.length - 1)
      story.add(bottle, { y: [-420, 0], opacity: [0, 1], duration: dropFor, ease: 'out(2)' }, at)
      changes.push([at + dropFor * 0.9, 1])
    })

    // Sale: the last three slide off, and the receipt prints in their place.
    const sold = bottles.slice(stockAfter(2)).reverse()
    sold.forEach((bottle, i) => {
      const at = sale.at + sale.for * 0.12 * i
      story.add(bottle, { x: [0, 260], duration: sale.for * 0.4, ease: 'in(2)' }, at)
      changes.push([at + sale.for * 0.3, -1])
    })
    story
      .add(receipt, { opacity: [0, 1], duration: 1 }, sale.at + sale.for * 0.5)
      .add(receipt, { y: [150, 0], duration: sale.for * 0.45, ease: steps(9) }, sale.at + sale.for * 0.5)
      .add(
        receipt,
        { y: { to: -40 }, opacity: { to: 0 }, duration: breakage.for * 0.4, ease: 'in(2)' },
        breakage.at - breakage.for * 0.5,
      )

    // Breakage: one tips over and leaves pieces behind, swept up by closing.
    const broken = bottles[CLOSING_STOCK]
    story
      .add(broken, { rotate: [0, 82], duration: breakage.for * 0.5, ease: 'in(3)' }, breakage.at)
      .add(
        broken,
        { opacity: { to: 0 }, duration: breakage.for * 0.08 },
        breakage.at + breakage.for * 0.46,
      )
      .add(
        shards,
        { opacity: [0, 1], scale: [0.4, 1], duration: breakage.for * 0.12, ease: 'out(3)' },
        breakage.at + breakage.for * 0.46,
      )
      .add(shards, { opacity: { to: 0 }, duration: closing.for * 0.3 }, closing.at)
    changes.push([breakage.at + breakage.for * 0.5, -1])

    // Each change is pinned to the counter as it happens.
    const pinned = [delivery, sale, breakage, closing]
    pinned.forEach((moment, i) => {
      story.add(
        tags[i + 1],
        { opacity: [0, 1], y: [40, 0], rotate: [-8, 0], duration: moment.for * 0.35, ease: 'outBack' },
        moment.at + moment.for * 0.6,
      )
    })

    // The sky, and the sun crossing it.
    const width = stage.offsetWidth - sun.offsetWidth
    const height = stage.offsetHeight
    const dusk = (breakage.at + breakage.for + closing.at) / 2
    story
      .add(stage, { backgroundColor: [SKY.dawn, SKY.day], duration: sale.at - delivery.at }, delivery.at)
      .add(stage, { backgroundColor: SKY.afternoon, duration: breakage.at - sale.at - sale.for }, sale.at + sale.for)
      .add(stage, { backgroundColor: SKY.night, duration: closing.at + closing.for * 0.5 - dusk }, dusk)
      .add(sun, { opacity: [0, 1], duration: 1 }, 0)
      .add(sun, { x: [width * 0.02, width * 0.98], duration: closing.at - delivery.at }, delivery.at)
      .add(sun, { y: [height * 0.3, height * 0.03], duration: sale.at - delivery.at, ease: 'out(2)' }, delivery.at)
      .add(sun, { y: { to: height * 0.4 }, duration: closing.at - sale.at, ease: 'in(2)' }, sale.at)
      .add(sun, { opacity: { to: 0 }, duration: closing.for * 0.2 }, closing.at - closing.for * 0.2)
      .add('[data-moon]', { opacity: [0, 1], y: [60, 0], duration: closing.for, ease: 'out(3)' }, closing.at)
      .add('[data-glow]', { opacity: [0.1, 0.55], duration: closing.for * 0.6 }, closing.at)
      // Makes the timeline end where the scroll does.
      .add({ duration: 1 }, length - 1)

    return () => {
      story.revert()
      count.textContent = String(CLOSING_STOCK)
    }
  })
}

/** The ID tags swing to a stop as they come into view, once. */
function swingTags(demo: HTMLElement) {
  const swing = animate('[data-id-tag]', {
    rotate: [{ from: -7, to: 5 }, { to: -3 }, { to: 1.5 }, { to: 0 }],
    duration: 1900,
    delay: stagger(140),
    ease: 'inOutSine',
    autoplay: onScroll({
      target: demo.querySelector<HTMLElement>('[data-id-tag]')!,
      enter: { target: 'top', container: '80%' },
    }),
  })
  return () => {
    swing.revert()
  }
}

/** The shutter comes down over the last of the page. */
function closeStore(closing: HTMLElement) {
  const shutter = animate('[data-closing-shutter]', {
    y: ['-88%', '0%'],
    ease: 'linear',
    autoplay: onScroll({
      target: closing,
      enter: { target: 'top', container: '75%' },
      leave: { target: 'bottom', container: 'bottom' },
      sync: FOLLOW,
    }),
  })
  return () => {
    shutter.revert()
  }
}

/** Starts the page's motion. Returns a function that takes all of it back. */
export function startLandingMotion(root: HTMLElement): () => void {
  let opened = false
  const scope = createScope({
    root,
    mediaQueries: { motion: MOTION_QUERY, wide: '(min-width: 900px)' },
  }).add((self) => {
    if (!self?.matches.motion) {
      root.removeAttribute('data-waiting')
      return
    }
    const undo = [
      playWithGoods(root),
      tellTheDay(root.querySelector<HTMLElement>('[data-day]')!, self.matches.wide),
      swingTags(root.querySelector<HTMLElement>('[data-demo]')!),
      closeStore(root.querySelector<HTMLElement>('[data-closing]')!),
    ]
    // Crossing a breakpoint starts the scenes again, but the store opens once.
    if (!opened) undo.push(openStore(root))
    opened = true
    return () => undo.forEach((stop) => stop())
  })
  return () => {
    scope.revert()
  }
}
