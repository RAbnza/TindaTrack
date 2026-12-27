import { useMemo, useState } from 'react'
import type { Product } from '../../types/product'

/** 'all', 'low', 'off', or 'category:' and its name in lower case. */
export type ProductFilterValue = string

const categoryOf = (product: Product) => product.category?.trim() || 'Other'
const categoryFilter = (product: Product) =>
  `category:${categoryOf(product).toLowerCase()}`

/**
 * Search box and chips over a list of products. `low` and `off` add chips for
 * products that need restocking and products no longer for sale.
 */
export function useProductFilter(
  products: Product[],
  { low = false, off = false, start = 'all' } = {},
) {
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<ProductFilterValue>(start)

  const chips = useMemo(() => {
    const active = products.filter((product) => product.active)
    const lowCount = active.filter((product) => product.lowStock).length
    const offCount = products.length - active.length
    const categories = new Map(
      active.map((product) => [categoryFilter(product), categoryOf(product)]),
    )
    return [
      { value: 'all', label: 'All' },
      low && lowCount > 0 && { value: 'low', label: `Low stock (${lowCount})` },
      ...[...categories]
        .map(([value, label]) => ({ value, label }))
        .sort((a, b) => a.label.localeCompare(b.label)),
      off && offCount > 0 && { value: 'off', label: `Not for sale (${offCount})` },
    ].filter((chip) => chip !== false)
  }, [products, low, off])

  const matches = useMemo(() => {
    const words = search.trim().toLowerCase()
    return products
      .filter(
        (product) =>
          product.active === (filter !== 'off') &&
          (filter !== 'low' || product.lowStock) &&
          (!filter.startsWith('category:') ||
            categoryFilter(product) === filter) &&
          `${product.name} ${product.sku}`.toLowerCase().includes(words),
      )
      .sort((a, b) => a.name.localeCompare(b.name))
  }, [products, search, filter])

  return { search, setSearch, filter, setFilter, chips, matches }
}
