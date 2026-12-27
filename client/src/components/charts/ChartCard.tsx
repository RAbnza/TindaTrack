import { useId, useState, type ReactNode } from 'react'
import { Card } from '../ui'

type ChartCardProps = {
  title: string
  note?: ReactNode
  /** The same numbers as rows, for anyone who prefers reading them. */
  table?: { head: string[]; rows: string[][] }
  className?: string
  children: ReactNode
}

/** A titled card with a chart that can be read as a table instead. */
export function ChartCard({
  title,
  note,
  table,
  className = '',
  children,
}: ChartCardProps) {
  const [asTable, setAsTable] = useState(false)
  const titleId = useId()
  return (
    <Card className={`chart-card ${className}`} role="region" aria-labelledby={titleId}>
      <header>
        <div className="min-w-0">
          <h2 id={titleId} className="sign text-lg">
            {title}
          </h2>
          {note && <p className="text-ui text-muted-foreground">{note}</p>}
        </div>
        {table && (
          <button
            type="button"
            className="chart-toggle"
            aria-pressed={asTable}
            onClick={() => setAsTable(!asTable)}
          >
            {asTable ? 'Chart' : 'Table'}
            <span className="sr-only"> of {title.toLowerCase()}</span>
          </button>
        )}
      </header>
      {asTable && table ? (
        <table className="chart-table">
          <thead>
            <tr>
              {table.head.map((cell) => (
                <th key={cell} scope="col">
                  {cell}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row) => (
              <tr key={row[0]}>
                {row.map((cell, index) =>
                  index === 0 ? (
                    <th key={index} scope="row">
                      {cell}
                    </th>
                  ) : (
                    <td key={index}>{cell}</td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        children
      )}
    </Card>
  )
}
