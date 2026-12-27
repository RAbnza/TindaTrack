/** A T for TindaTrack, made of a store awning on its post. Same drawing as
    public/favicon.svg. */
export function BrandMark() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className="size-9 shrink-0">
      <rect width="32" height="32" rx="6" fill="var(--primary)" />
      <path d="M13 12h6v15h-6z" fill="var(--store-yellow)" />
      <path
        d="M3.5 6h5v5a2.5 2.5 0 0 1-5 0zm10 0h5v5a2.5 2.5 0 0 1-5 0zm10 0h5v5a2.5 2.5 0 0 1-5 0z"
        fill="var(--store-red)"
      />
      <path
        d="M8.5 6h5v5a2.5 2.5 0 0 1-5 0zm10 0h5v5a2.5 2.5 0 0 1-5 0z"
        fill="var(--store-cream)"
      />
    </svg>
  )
}
