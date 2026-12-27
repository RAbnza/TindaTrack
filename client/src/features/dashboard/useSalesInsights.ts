import { useCallback, useEffect, useState } from 'react'
import { getDailySales } from '../../api/reports.api'
import { browseDailySales } from '../../api/workspace.api'
import type { DailySalesReport } from '../../types/report'
import { daysBefore, type DayTotal } from './insights'

export type SalesInsights = {
  today: DailySalesReport
  /** The six days before today, oldest first. */
  earlier: DayTotal[]
}

/**
 * Today's sales in full, and one total for each of the six days before. Only
 * owners may read reports, so pass null for staff.
 */
export function useSalesInsights(date: string | null) {
  const [insights, setInsights] = useState<SalesInsights | null>(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (date === null) return
    const controller = new AbortController()
    Promise.all([
      getDailySales(date),
      ...daysBefore(date, 6).map((day) =>
        browseDailySales(
          { date: day, page: 1, pageSize: 1 },
          controller.signal,
        ),
      ),
    ])
      .then(([today, ...earlier]) => {
        if (controller.signal.aborted) return
        setInsights({
          today,
          earlier: earlier.map((day) => ({
            date: day.date,
            total: Number(day.totalSalesAmount),
            count: day.saleCount,
          })),
        })
        setFailed(false)
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true)
      })
    return () => controller.abort()
  }, [date, attempt])

  const retry = useCallback(() => {
    setFailed(false)
    setAttempt((n) => n + 1)
  }, [])
  return { insights, failed, retry }
}
