import { useState, type KeyboardEvent } from 'react'
import { axisTicks, shortPeso } from './scale'

export type Column = {
  key: string
  /** Under the column. Leave empty where labels would crowd. */
  tick: string
  /** In the tooltip, spelled out. */
  label: string
  value: number
  /** The value in full. */
  shown: string
  detail: string
}

type ColumnChartProps = {
  label: string
  columns: Column[]
  /** The one column the chart is about. */
  highlight?: string
}

/** Peso amounts as columns. Point at one, tap it or use the arrow keys. */
export function ColumnChart({ label, columns, highlight }: ColumnChartProps) {
  const [active, setActive] = useState<number | null>(null)
  const [stop, setStop] = useState(0)
  const ticks = axisTicks(Math.max(...columns.map((column) => column.value)))
  const top = ticks[ticks.length - 1]
  const middle = (index: number) => ((index + 0.5) / columns.length) * 100
  // Fewer columns than before leaves the old stop behind.
  const tabStop = Math.min(stop, columns.length - 1)

  function handleKeyDown(event: KeyboardEvent<HTMLElement>, index: number) {
    const next = { ArrowRight: index + 1, ArrowLeft: index - 1 }[event.key]
    if (next === undefined || !columns[next]) return
    event.preventDefault()
    setStop(next)
    const slots = event.currentTarget.parentElement?.children
    ;(slots?.[next] as HTMLElement | undefined)?.focus()
  }

  const shown = active === null ? undefined : columns[active]
  return (
    <div className="columns" role="group" aria-label={label}>
      <div className="columns-plot">
        {ticks.map((tick) => (
          <span
            key={tick}
            className="columns-grid"
            style={{ bottom: `${(tick / top) * 100}%` }}
            aria-hidden="true"
          >
            <span>{shortPeso(tick)}</span>
          </span>
        ))}
        <div className="columns-slots" onPointerLeave={() => setActive(null)}>
          {columns.map((column, index) => (
            <span
              key={column.key}
              role="img"
              tabIndex={index === tabStop ? 0 : -1}
              aria-label={`${column.label}: ${column.shown}, ${column.detail}`}
              className="columns-slot"
              data-active={index === active}
              onPointerEnter={() => setActive(index)}
              onFocus={() => {
                setActive(index)
                setStop(index)
              }}
              onBlur={() => setActive(null)}
              onKeyDown={(event) => handleKeyDown(event, index)}
            >
              <span
                className="columns-bar"
                data-highlight={column.key === highlight}
                style={{ height: `${(column.value / top) * 100}%` }}
              />
            </span>
          ))}
        </div>
        {shown && active !== null && (
          <div
            className="chart-tip"
            aria-hidden="true"
            style={{
              left: `${middle(active)}%`,
              // Leans inward near the edges, so it never leaves the chart.
              translate: `${-middle(active)}% 0`,
            }}
          >
            <strong>{shown.shown}</strong>
            <span>{shown.label}</span>
            <span>{shown.detail}</span>
          </div>
        )}
      </div>
      <div className="columns-ticks" aria-hidden="true">
        {columns.map((column) => (
          <span key={column.key} data-highlight={column.key === highlight}>
            {column.tick}
          </span>
        ))}
      </div>
    </div>
  )
}
