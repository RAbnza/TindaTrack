import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'

/**
 * The products a link asked for, as in `/receiving?products=3,8`. The address is
 * tidied afterwards, so refreshing doesn't ask for them again.
 */
export function useLinkedProducts(): number[] {
  const [params, setParams] = useSearchParams()
  const [ids] = useState(() => [
    ...new Set(
      (params.get('products') ?? '')
        .split(',')
        .map(Number)
        .filter((id) => Number.isInteger(id) && id > 0),
    ),
  ])
  const linked = params.has('products')
  useEffect(() => {
    if (linked) setParams({}, { replace: true })
  }, [linked, setParams])
  return ids
}
