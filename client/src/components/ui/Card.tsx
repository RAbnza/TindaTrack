import type {
  HTMLAttributes,
  ReactNode,
} from 'react'

type CardProps =
  HTMLAttributes<HTMLDivElement> & {
    children: ReactNode
    /** `bare` leaves the look to a class of its own. */
    surface?: 'default' | 'tint' | 'bare'
  }

export function Card({
  children,
  className = '',
  surface = 'default',
  ...props
}: CardProps) {
  return (
    <div
      className={[
        'ui-card',
        surface !== 'bare' &&
          'rounded-[var(--radius-card)] border border-border text-card-foreground',
        surface === 'tint' && 'bg-surface-tint',
        surface === 'default' && 'bg-card',
        className,
      ].filter(Boolean).join(' ')}
      {...props}
    >
      {children}
    </div>
  )
}
