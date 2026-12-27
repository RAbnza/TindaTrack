export type CorrectionKind = 'COUNTED' | 'BROKEN' | 'EXPIRED' | 'USED' | 'OTHER'

export const correctionKinds: Array<{ value: CorrectionKind; label: string }> = [
  { value: 'COUNTED', label: 'Counted' },
  { value: 'BROKEN', label: 'Broken' },
  { value: 'EXPIRED', label: 'Expired' },
  { value: 'USED', label: 'Used at home' },
  { value: 'OTHER', label: 'Other' },
]

export type Correction = {
  kind: CorrectionKind | null
  /** What is really on the shelf, for Counted. */
  counted: string
  /** How many, for everything else. */
  quantity: number
  /** Only Other can add stock. */
  adding: boolean
  note: string
}

export const emptyCorrection: Correction = {
  kind: null,
  counted: '',
  quantity: 1,
  adding: false,
  note: '',
}

/** How much the stock changes by, or null while it isn't filled in properly. */
export function correctionDelta(
  { kind, counted, quantity, adding }: Correction,
  stock: number,
): number | null {
  if (kind === null) return null
  if (kind === 'COUNTED')
    return /^\d+$/.test(counted.trim()) ? Number(counted) - stock : null
  if (!Number.isInteger(quantity) || quantity < 1) return null
  return kind === 'OTHER' && adding ? quantity : -quantity
}

/** The reason that is saved with the correction. */
export function correctionReason({ kind, counted, note }: Correction): string {
  const extra = note.trim()
  if (kind === 'OTHER') return extra
  const label =
    kind === 'COUNTED'
      ? `Counted ${Number(counted)} on the shelf`
      : (correctionKinds.find((item) => item.value === kind)?.label ?? '')
  return extra ? `${label}: ${extra}` : label
}
