import { Input } from '../../components/ui/Field'
import { peso } from '../workspace/format'
import { changeFrom, handyAmounts } from './change'

/** Works out the change. Nothing typed here is saved or printed. */
export function ChangeCalculator({
  total,
  received,
  onReceivedChange,
}: {
  total: number
  received: string
  onReceivedChange: (received: string) => void
}) {
  const change = changeFrom(received, total)
  return (
    <div className="change-box">
      <div className="flex items-center justify-between gap-3">
        <label htmlFor="cash-received" className="text-ui font-medium">
          Cash received
        </label>
        <Input
          id="cash-received"
          type="text"
          inputMode="decimal"
          autoComplete="off"
          placeholder="₱ 0.00"
          value={received}
          onChange={(event) => onReceivedChange(event.target.value)}
          className="max-w-32 text-right tabular-nums"
        />
      </div>
      <div className="mt-2 flex gap-2">
        {handyAmounts(total).map((amount) => (
          <button
            key={amount}
            type="button"
            className="chip flex-1"
            aria-pressed={Number(received) === amount}
            onClick={() => onReceivedChange(String(amount))}
          >
            ₱{amount.toLocaleString('en-PH')}
          </button>
        ))}
      </div>
      <p role="status" className="change-answer">
        {change === null ? (
          <span className="text-muted-foreground">Optional, to work out the change</span>
        ) : change < 0 ? (
          <span className="text-destructive">
            Still short <strong className="sign">{peso(-change)}</strong>
          </span>
        ) : (
          <>
            Change <strong className="sign">{peso(change)}</strong>
          </>
        )}
      </p>
    </div>
  )
}
