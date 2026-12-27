import { useEffect, useRef, useState } from 'react'
import { AppIcon } from '../../components/AppIcon'
import { Button, Card } from '../../components/ui'
import type { CreatedSale } from '../../types/sale'
import { paymentLabel, peso } from '../workspace/format'

const dateFormatter = new Intl.DateTimeFormat('en-PH', {
  timeZone: 'Asia/Manila',
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
})

type SaleReceiptProps = {
  sale: CreatedSale
  /** Cash change to hand back. Shown here only, never on the receipt. */
  change: number | null
  onDismiss: () => void
}

/** The sale that was just recorded, using only what the server sent back. */
export function SaleReceipt({ sale, change, onDismiss }: SaleReceiptProps) {
  const [open, setOpen] = useState(false)
  const banner = useRef<HTMLDivElement>(null)
  // The next key press starts from here. Waits a frame, because the closing
  // sheet on a small screen gives focus back to the button that opened it.
  useEffect(() => {
    const frame = requestAnimationFrame(() => banner.current?.focus())
    return () => cancelAnimationFrame(frame)
  }, [sale.id])

  return (
    <Card className="print-document mt-5 overflow-hidden">
      <div
        ref={banner}
        tabIndex={-1}
        className="sale-done no-print"
        role="status"
      >
        <div>
          <p className="font-semibold">
            Sale recorded: {peso(sale.totalAmount)}, {paymentLabel(sale.paymentMethod)}
          </p>
          {change !== null && change > 0 && (
            <p className="mt-0.5">
              Give back <strong className="sign text-2xl">{peso(change)}</strong>
            </p>
          )}
        </div>
        <div className="-ml-px flex flex-wrap items-center gap-1">
          <Button
            variant="secondary"
            className="px-3!"
            onClick={() => window.print()}
          >
            Print receipt
          </Button>
          <Button
            variant="ghost"
            className="px-3!"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? 'Hide receipt' : 'See receipt'}
          </Button>
          <Button
            variant="ghost"
            aria-label="Dismiss"
            className="px-3!"
            onClick={onDismiss}
          >
            <AppIcon name="close" />
          </Button>
        </div>
      </div>

      <div
        className={`receipt-print-body p-5 sm:p-6 ${open ? '' : 'receipt-folded'}`}
      >
        <header className="text-center">
          <h2 className="text-lg font-semibold tracking-tight text-foreground">
            TindaTrack
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">Sale Receipt</p>
        </header>
        <dl className="mt-6 space-y-2 border-y border-border py-4 text-sm">
          {[
            ['Sale', `#${sale.id}`],
            ['Date & time', dateFormatter.format(new Date(sale.createdAt))],
            ['Recorded by', sale.recordedByName],
            ['Payment', paymentLabel(sale.paymentMethod)],
          ].map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="text-right font-medium text-foreground">{value}</dd>
            </div>
          ))}
        </dl>
        <section className="mt-5">
          <h3 className="text-sm font-semibold text-foreground">Items</h3>
          <div className="mt-3 divide-y divide-border">
            {sale.items.map((item) => (
              <div
                key={item.productId}
                className="flex items-start justify-between gap-4 py-3"
              >
                <div className="min-w-0">
                  <p className="font-medium text-foreground">{item.productName}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {item.quantity} × {peso(item.unitPrice)}
                  </p>
                </div>
                <p className="shrink-0 font-medium tabular-nums text-foreground">
                  {peso(item.lineTotal)}
                </p>
              </div>
            ))}
          </div>
        </section>
        <div className="mt-5 flex items-end justify-between gap-4 border-t border-border pt-4">
          <p className="font-semibold text-foreground">Total</p>
          <p className="text-xl font-semibold tabular-nums text-foreground">
            {peso(sale.totalAmount)}
          </p>
        </div>
      </div>
    </Card>
  )
}
