import { AppIcon } from '../AppIcon'
import { Button } from './Button'
import { Input } from './Field'

/** A number with − and + beside it. An emptied box counts as 0. */
export function QuantityControl({
  id,
  label,
  value,
  onChange,
  max,
}: {
  id?: string
  label: string
  value: number
  onChange: (value: number) => void
  max?: number
}) {
  return (
    <div className="quantity-control inline-flex items-center gap-1">
      <Button
        variant="secondary"
        className="min-w-11 px-2"
        aria-label={`Decrease ${label}`}
        disabled={value <= 1}
        onClick={() => onChange(Math.max(1, value - 1))}
      >
        <AppIcon name="minus" />
      </Button>
      <Input
        id={id}
        aria-label={label}
        type="number"
        inputMode="numeric"
        min={1}
        max={max}
        step={1}
        className="text-center tabular-nums"
        value={value || ''}
        onChange={(event) => onChange(Number(event.target.value))}
      />
      <Button
        variant="secondary"
        className="min-w-11 px-2"
        aria-label={`Increase ${label}`}
        disabled={max !== undefined && value >= max}
        onClick={() => onChange(value + 1)}
      >
        <AppIcon name="plus" />
      </Button>
    </div>
  )
}
