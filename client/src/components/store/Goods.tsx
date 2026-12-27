import type { ReactNode } from 'react'

/*
 * Flat drawings of the things a sari-sari store sells. Every label is made up.
 * Each drawing stands on the bottom edge of a 100-unit-tall box, so a row of
 * them lines up on a shelf at any size.
 */
const INK = '#2a1a14'
const CREAM = '#fff6e3'
const RED = '#c8322b'
const YELLOW = '#f7b82d'
const GREEN = '#2f8a5b'
const BLUE = '#3157a0'

function Label({
  x,
  y,
  size = 9,
  fill = CREAM,
  children,
}: {
  x: number
  y: number
  size?: number
  fill?: string
  children: string
}) {
  return (
    <text x={x} y={y} fontSize={size} fill={fill} textAnchor="middle" className="store-label">
      {children}
    </text>
  )
}

/** The cola bottle from the scroll story: 36 wide, 104 tall, standing on y = 0. */
export function ColaBottle() {
  return (
    <>
      <path
        d="M-6-98h12v16c0 9 12 14 12 28v48c0 4-2 6-6 6h-24c-4 0-6-2-6-6v-48c0-14 12-19 12-28z"
        fill="#5b211b"
      />
      <path d="M-11-60c1-6 5-10 7-15v69h-4c-2 0-3-1-3-3z" fill="#fff" opacity=".16" />
      <rect x="-8" y="-104" width="16" height="9" rx="2" fill={YELLOW} />
      <rect x="-18" y="-48" width="36" height="24" fill={RED} />
      <Label x={0} y={-32} size={11}>
        COLA
      </Label>
    </>
  )
}

const drawings = {
  cola: {
    width: 40,
    art: (
      <g transform="translate(20 100) scale(.95)">
        <ColaBottle />
      </g>
    ),
  },
  suka: {
    width: 38,
    art: (
      <>
        <path d="M14 14h10v14c0 8 10 10 10 22v44c0 4-2 6-5 6H9c-3 0-5-2-5-6V50c0-12 10-14 10-22z" fill="#e9dfc2" />
        <path d="M4 58h30v36c0 4-2 6-5 6H9c-3 0-5-2-5-6z" fill="#d9c691" />
        <rect x="12" y="6" width="14" height="10" rx="2" fill={GREEN} />
        <rect x="4" y="56" width="30" height="24" fill={GREEN} />
        <Label x={19} y={72}>SUKA</Label>
      </>
    ),
  },
  sardinas: {
    width: 56,
    art: (
      <>
        <rect x="2" y="44" width="52" height="56" rx="5" fill={RED} />
        <rect x="2" y="44" width="52" height="7" rx="3" fill="#cfd6df" />
        <rect x="2" y="93" width="52" height="7" rx="3" fill="#cfd6df" />
        <rect x="2" y="60" width="52" height="22" fill={CREAM} className="store-plain-band" />
        <g className="store-detail">
          <path d="M12 68c8-8 20-8 26 0l7-5v10l-7-5c-6 8-18 8-26 0z" fill={CREAM} />
          <circle cx="18" cy="67" r="1.6" fill={INK} />
        </g>
        <Label x={28} y={87} size={8}>SARDINAS</Label>
      </>
    ),
  },
  gatas: {
    width: 50,
    art: (
      <>
        <rect x="2" y="26" width="46" height="74" rx="4" fill={CREAM} />
        <rect x="2" y="26" width="46" height="8" rx="3" fill={BLUE} />
        <path d="M2 74c14-10 30 8 46-4v26c0 3-2 4-4 4H6c-2 0-4-1-4-4z" fill={BLUE} />
        <Label x={25} y={58} size={12} fill={BLUE}>GATAS</Label>
      </>
    ),
  },
  kape: {
    width: 52,
    art: (
      <>
        <path d="M5 30h42l3 66c0 2-1 4-3 4H5c-2 0-3-2-3-4z" fill="#6b3a20" />
        <path d="M5 30h42l1 10H4z" fill={YELLOW} />
        <path d="M15 66h20v8c0 7-4 10-10 10s-10-3-10-10zM35 68h3c5 0 5 9 0 9h-3" fill={CREAM} stroke={CREAM} />
        <Label x={26} y={57} size={13} fill={YELLOW}>KAPE</Label>
      </>
    ),
  },
  pansit: {
    width: 66,
    art: (
      <>
        <path d="m3 42 5-3 5 3 5-3 5 3 5-3 5 3 5-3 5 3 5-3 5 3 5-3 5 3v55l-5 3H8l-5-3z" fill={YELLOW} />
        <path d="M3 72h60v16H3z" fill={RED} />
        <path d="M13 55c5-6 8 6 13 0s8 6 13 0 8 6 13 0M13 63c5-6 8 6 13 0s8 6 13 0 8 6 13 0" fill="none" stroke={CREAM} strokeWidth="3" />
        <Label x={33} y={84} size={11}>PANSIT</Label>
      </>
    ),
  },
  sabon: {
    width: 62,
    art: (
      <>
        <rect x="2" y="66" width="58" height="34" rx="3" fill={GREEN} />
        <rect x="2" y="32" width="58" height="34" rx="3" fill="#f2f5f0" />
        <path d="M2 56h58v10H2zM2 90h58v10H2z" fill={YELLOW} opacity=".9" />
        <Label x={31} y={51} size={12} fill={GREEN}>SABON</Label>
        <Label x={31} y={85} size={12}>SABON</Label>
      </>
    ),
  },
  candy: {
    width: 60,
    art: (
      <>
        <rect x="10" y="22" width="40" height="13" rx="3" fill={RED} />
        <path d="M12 35h36c6 4 10 9 10 16v41c0 5-3 8-8 8H10c-5 0-8-3-8-8V51c0-7 4-12 10-16z" fill="#dcebf2" />
        {[
          [12, 91, RED], [24, 92, YELLOW], [36, 91, GREEN], [48, 91, BLUE],
          [17, 81, GREEN], [30, 81, RED], [43, 81, YELLOW],
          [11, 72, YELLOW], [24, 71, BLUE], [36, 71, RED], [49, 72, GREEN],
          [18, 62, RED], [31, 61, GREEN], [43, 62, BLUE],
        ].map(([x, y, fill]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="5.6" fill={String(fill)} />
        ))}
        <path d="M8 52c0-5 3-8 6-10v48H8z" fill="#fff" opacity=".6" />
      </>
    ),
  },
  itlog: {
    width: 84,
    art: (
      <>
        {[14, 33, 52, 71].map((x) => (
          <ellipse key={x} cx={x} cy="80" rx="9" ry="12" fill="#f3d9b8" />
        ))}
        {[23, 42, 61].map((x) => (
          <ellipse key={x} cx={x} cy="66" rx="9" ry="12" fill="#fae8cf" />
        ))}
        <path d="M2 82h80l-5 16c0 1-1 2-3 2H10c-2 0-3-1-3-2z" fill="#8b97a8" />
      </>
    ),
  },
  shampoo: {
    width: 40,
    art: (
      <>
        <rect x="13" y="16" width="14" height="14" rx="2" fill={CREAM} stroke="#d9c691" />
        <path d="M9 30h22c5 3 7 8 7 14v50c0 4-2 6-5 6H7c-3 0-5-2-5-6V44c0-6 2-11 7-14z" fill={GREEN} />
        <path d="M2 54h36v28H2z" fill={CREAM} />
        <path d="M20 58c5 6 7 9 7 13a7 7 0 0 1-14 0c0-4 2-7 7-13z" fill={BLUE} />
      </>
    ),
  },
  bigas: {
    width: 72,
    art: (
      <>
        <path d="M16 26c8 5 32 5 40 0l5 8c9 16 11 40 7 58-1 5-4 8-9 8H13c-5 0-8-3-9-8-4-18-2-42 7-58z" fill="#e9dfc2" />
        <path d="M12 32c12 6 36 6 48 0" fill="none" stroke={RED} strokeWidth="4" />
        <ellipse cx="36" cy="68" rx="20" ry="17" fill={GREEN} />
        <path d="M36 80V60M36 66c-5 0-8-3-8-8 5 0 8 3 8 8zM36 72c5 0 8-3 8-8-5 0-8 3-8 8z" fill={CREAM} stroke={CREAM} strokeWidth="1.5" />
      </>
    ),
  },
  kahon: {
    width: 74,
    art: (
      <>
        <rect x="2" y="42" width="70" height="58" rx="2" fill="#c8935a" />
        <path d="M2 44c0-1 1-2 2-2h66c1 0 2 1 2 2v10H2z" fill="#a8713d" />
        <path d="M30 42h14v24l-7-5-7 5z" fill="#e9dfc2" />
      </>
    ),
  },
} satisfies Record<string, { width: number; art: ReactNode }>

export type GoodName = keyof typeof drawings

/** `plain` leaves off the words, and the fish, to stand in for a real product. */
export function Good({ name, plain = false }: { name: GoodName; plain?: boolean }) {
  const { width, art } = drawings[name]
  return (
    <svg
      className="store-good"
      viewBox={`0 0 ${width} 100`}
      aria-hidden="true"
      data-good
      data-plain={plain || undefined}
    >
      {art}
    </svg>
  )
}

const sachets = {
  shampoo: { fill: GREEN, band: CREAM, text: 'SHAMPOO', size: 8 },
  kape: { fill: '#6b3a20', band: YELLOW, text: 'KAPE', size: 12 },
  gatas: { fill: CREAM, band: BLUE, text: 'GATAS', size: 11 },
  tsitsirya: { fill: RED, band: YELLOW, text: 'CHICHIRYA', size: 7 },
  sabon: { fill: YELLOW, band: GREEN, text: 'SABON', size: 11 },
}

export type SachetName = keyof typeof sachets

/** A strip of tear-off sachets, hung from the awning and sold one at a time. */
export function SachetStrip({ name, count }: { name: SachetName; count: number }) {
  const { fill, band, text, size } = sachets[name]
  const ink = fill === CREAM ? BLUE : fill === YELLOW ? INK : CREAM
  return (
    <svg className="store-sachets" viewBox={`0 0 46 ${count * 40 + 14}`} data-sachets>
      <path d="M23 0v14" stroke="#d9c691" strokeWidth="2" />
      {Array.from({ length: count }, (_, i) => (
        <g key={i} transform={`translate(0 ${i * 40 + 14})`}>
          <rect width="46" height="39" fill={fill} />
          <rect width="46" height="6" fill={band} />
          <rect y="33" width="46" height="6" fill={band} />
          <Label x={23} y={24} size={size} fill={ink}>{text}</Label>
          <path d="M0 39.5h46" stroke={INK} strokeDasharray="2 2" opacity=".5" />
        </g>
      ))}
    </svg>
  )
}

/** The store cat, asleep on the counter. */
export function Cat() {
  return (
    <svg className="store-cat" viewBox="0 0 120 58" aria-hidden="true">
      <path
        d="M100 50c16 0 18-14 9-20"
        fill="none"
        stroke="#d98232"
        strokeWidth="8"
        strokeLinecap="round"
        data-cat-tail
      />
      <path d="M22 58c-6-20 10-38 42-38 30 0 46 18 42 38z" fill="#e8943f" />
      <path d="M60 20c2 6 2 10 0 15M74 21c3 6 3 10 1 15M87 26c3 5 4 9 2 14" stroke="#c46f25" strokeWidth="4" strokeLinecap="round" fill="none" />
      <path d="M8 40V18l11 8h14l11-8v22c0 10-8 17-18 17S8 50 8 40z" fill="#e8943f" />
      <path d="M15 40c3 3 6 3 8 0M29 40c3 3 6 3 8 0" stroke={INK} strokeWidth="2" strokeLinecap="round" fill="none" />
      <path d="m24 45 2 2 2-2z" fill={INK} />
    </svg>
  )
}
