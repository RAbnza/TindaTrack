import { Input } from '../../components/ui/Field'
import type { useProductFilter } from './useProductFilter'

export function ProductFilters({
  filter: { search, setSearch, filter, setFilter, chips },
}: {
  filter: ReturnType<typeof useProductFilter>
}) {
  return (
    <div className="product-filters">
      <Input
        type="search"
        aria-label="Search products"
        placeholder="Search by name or code"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        className="min-h-12"
      />
      <div className="chips" role="group" aria-label="Show only">
        {chips.map((chip) => (
          <button
            key={chip.value}
            type="button"
            className="chip"
            aria-pressed={chip.value === filter}
            onClick={() => setFilter(chip.value)}
          >
            {chip.label}
          </button>
        ))}
      </div>
    </div>
  )
}
