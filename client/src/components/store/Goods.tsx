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
        <path d="M12 68c8-8 20-8 26 0l7-5v10l-7-5c-6 8-18 8-26 0z" fill={CREAM} />
        <circle cx="18" cy="67" r="1.6" fill={INK} />
        <Label x={28} y={87} size={8}>SARDINAS</Label>
      </>
    ),
  },
  gatas: {
    width: 50,
    art: (
      <>
        <rect x="2" y="26" width="46" height="73" rx="4" fill="#fff" stroke="#c9d3dc" strokeWidth="1.5" />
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
  delata: {
    width: 50,
    art: (
      <>
        <rect x="2" y="50" width="46" height="50" rx="5" fill={BLUE} />
        <rect x="2" y="50" width="46" height="7" rx="3" fill="#cfd6df" />
        <rect x="2" y="93" width="46" height="7" rx="3" fill="#cfd6df" />
        <path d="M12 75c0-8 8-11 15-10 8 0 12 5 11 11s-6 9-13 8c-8 0-13-2-13-9z" fill="#c9584c" />
        <path d="M17 74c1-4 5-5 9-5M28 78c3 0 5-1 6-4" fill="none" stroke={CREAM} strokeWidth="2.5" strokeLinecap="round" />
      </>
    ),
  },
  chips: {
    width: 60,
    art: (
      <>
        <path d="M6 28h48c-3 22-3 42 0 66H6c3-24 3-44 0-66z" fill={RED} />
        <path d="m4 22 4 4 4-4 4 4 5-4 4 4 5-4 5 4 4-4 5 4 4-4 4 4 4-4v9H4zM4 100l4-4 4 4 4-4 5 4 4-4 5 4 5-4 4 4 5-4 4 4 4-4 4 4v-9H4z" fill={YELLOW} />
        <path d="M14 66c4-10 18-14 26-7-3 10-16 15-26 7z" fill={YELLOW} />
        <path d="M22 79c2-10 15-16 25-11-1 11-14 18-25 11z" fill="#ffd778" />
        <path d="M20 64c4-3 9-5 14-4M28 77c4-4 8-6 13-6" fill="none" stroke="#d98a1f" strokeWidth="2" strokeLinecap="round" />
        <path d="M12 38h36v10H12z" fill={CREAM} />
      </>
    ),
  },
  biskwit: {
    width: 74,
    art: (
      <>
        <path d="M2 68h70v32H2z" fill={BLUE} />
        <path d="M2 68h7v32H2zM65 68h7v32h-7z" fill={YELLOW} />
        {[14, 37].map((x) => (
          <g key={x} transform={`translate(${x} 45)`}>
            <rect width="23" height="23" rx="4" fill="#e3b06a" />
            <path d="M6 6h.1M11.5 6h.1M17 6h.1M6 11.500h.1M11.5 11.500h.1M17 11.500h.1M6 17h.1M11.5 17h.1M17 17h.1" stroke="#a8713d" strokeWidth="2.6" strokeLinecap="round" />
          </g>
        ))}
        <circle cx="37" cy="84" r="10" fill={CREAM} />
        <circle cx="37" cy="84" r="6" fill="#e3b06a" />
      </>
    ),
  },
  tinapay: {
    width: 86,
    art: (
      <>
        <path d="M10 100c-3 0-5-2-5-5V72c-6-8-2-20 10-20h56c12 0 16 12 10 20v23c0 3-2 5-5 5z" fill="#c98645" />
        <path d="M14 95V71c-6-5-4-13 4-13h50c8 0 10 8 4 13v24z" fill="#e9b872" />
        <path d="m26 60 8 12M42 60l8 12M58 60l8 12" stroke="#a8713d" strokeWidth="4" strokeLinecap="round" />
      </>
    ),
  },
  tubig: {
    width: 36,
    art: (
      <>
        <rect x="12" y="8" width="12" height="9" rx="2" fill={BLUE} />
        <path d="M13 17h10v7c0 6 10 8 10 18v52c0 4-2 6-5 6H8c-3 0-5-2-5-6V42c0-10 10-12 10-18z" fill="#cfe6f5" />
        <path d="M3 50h30v22H3z" fill={BLUE} />
        <path d="M18 53c4 5 5 7 5 10a5 5 0 0 1-10 0c0-3 1-5 5-10z" fill="#fff" />
        <path d="M7 79h22M7 87h22" stroke="#9cc7e2" strokeWidth="2.5" strokeLinecap="round" />
      </>
    ),
  },
  juice: {
    width: 46,
    art: (
      <>
        <path d="M28 40V14l10-5" fill="none" stroke={RED} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="2" y="36" width="42" height="64" rx="3" fill={YELLOW} />
        <path d="M2 39c0-2 1-3 3-3h36c2 0 3 1 3 3v8H2z" fill={GREEN} />
        <circle cx="23" cy="73" r="15" fill={CREAM} />
        <circle cx="23" cy="73" r="12" fill="#ee8a2a" />
        <path d="M23 62v22M12 73h22M15.5 65.500l15 15M30.5 65.500l-15 15" stroke={CREAM} strokeWidth="1.8" />
      </>
    ),
  },
  toyo: {
    width: 38,
    art: (
      <>
        <path d="M14 14h10v14c0 8 10 10 10 22v44c0 4-2 6-5 6H9c-3 0-5-2-5-6V50c0-12 10-14 10-22z" fill="#3a1c12" />
        <rect x="12" y="6" width="14" height="10" rx="2" fill={RED} />
        <rect x="4" y="54" width="30" height="28" fill={YELLOW} />
        <path d="M4 54h30v5H4zM4 77h30v5H4z" fill={RED} />
        <ellipse cx="19" cy="68" rx="8" ry="5" fill="#3a1c12" />
      </>
    ),
  },
  ketsap: {
    width: 38,
    art: (
      <>
        <path d="m16 8 3-6 3 6v10h-6z" fill={CREAM} stroke="#d9c691" />
        <rect x="10" y="17" width="18" height="9" rx="2" fill={CREAM} stroke="#d9c691" />
        <path d="M10 26h18c5 5 7 11 7 20v48c0 4-2 6-5 6H8c-3 0-5-2-5-6V46c0-9 2-15 7-20z" fill={RED} />
        <path d="M3 54h32v26H3z" fill={CREAM} />
        <circle cx="19" cy="68" r="8" fill={RED} />
        <path d="m19 62-5-3M19 62l5-3M19 62v-4" stroke={GREEN} strokeWidth="2.5" strokeLinecap="round" />
      </>
    ),
  },
  mantika: {
    width: 48,
    art: (
      <>
        <rect x="16" y="12" width="14" height="10" rx="2" fill={RED} />
        <path d="M17 22h12v6c0 6 15 8 15 20v46c0 4-2 6-6 6H8c-4 0-6-2-6-6V48c0-12 15-14 15-20z" fill="#f6c94c" />
        <path d="M36 42c4 3 5 6 5 10v12c0 3-7 3-7 0V46z" fill={CREAM} />
        <path d="M2 68h42v20H2z" fill={CREAM} />
        <path d="M23 70c4 5 5.5 7 5.5 10a5.5 5.5 0 0 1-11 0c0-3 1.5-5 5.5-10z" fill="#e0a022" />
      </>
    ),
  },
  asukal: {
    width: 58,
    art: (
      <>
        <path d="M20 40 14 24c8 5 22 5 30 0l-6 16z" fill="#e8eef2" />
        <path d="M18 42h22c14 12 18 28 14 50-1 5-4 8-9 8H13c-5 0-8-3-9-8-4-22 0-38 14-50z" fill="#fff" stroke="#d5dde3" strokeWidth="1.5" />
        <path d="M8 66c8-4 14 3 22 0s14-2 20 0c2 8 2 16 1 25-1 4-3 6-7 6H14c-4 0-6-2-7-6-1-9-1-17 1-25z" fill="#eedfc3" />
        <path d="M18 41h22" stroke={RED} strokeWidth="5" strokeLinecap="round" />
        <path d="M18 76h.1M29 73h.1M40 77h.1M23 86h.1M35 87h.1" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
      </>
    ),
  },
  panlaba: {
    width: 58,
    art: (
      <>
        <path d="M5 26h48v70c0 2-2 4-4 4H9c-2 0-4-2-4-4z" fill={BLUE} />
        <path d="M5 26h48v10H5z" fill={YELLOW} />
        <circle cx="29" cy="67" r="18" fill={CREAM} />
        <path d="m21 56 5-3c1 3 5 3 6 0l5 3 5 6-5 4-1-2v14H22V64l-1 2-5-4z" fill={BLUE} />
        <circle cx="46" cy="47" r="4" fill="#bcd9ee" />
        <circle cx="12" cy="87" r="5" fill="#bcd9ee" />
        <circle cx="13" cy="45" r="2.5" fill="#bcd9ee" />
      </>
    ),
  },
  tutpeyst: {
    width: 34,
    art: (
      <>
        <path d="M3 14h28v7H3z" fill="#cfd6df" />
        <path d="M4 21h26l-4 64H8z" fill="#fff" stroke="#d5dde3" />
        <path d="M5 34h24l-1 17c-8 6-14-4-22 2z" fill={RED} />
        <path d="M6 53c8-6 14 4 22-2l-1 9c-8 6-13-3-20 1z" fill={BLUE} />
        <path d="M9 85h16v13c0 1-1 2-2 2H11c-1 0-2-1-2-2z" fill={RED} />
      </>
    ),
  },
  tisyu: {
    width: 66,
    art: (
      <>
        <path d="M6 60c0-8 8-12 20-12s20 4 20 12v30c0 7-8 10-20 10S6 97 6 90z" fill="#fff" stroke="#d5dde3" strokeWidth="1.5" />
        <path d="M46 60h16v34l-4-3-4 3-4-3-4 3z" fill="#fff" stroke="#d5dde3" strokeWidth="1.5" />
        <ellipse cx="26" cy="60" rx="20" ry="11" fill="#eef2f5" stroke="#d5dde3" strokeWidth="1.5" />
        <ellipse cx="26" cy="60" rx="7" ry="4" fill="#a8713d" />
        <path d="M50 70h8M50 79h8" stroke="#bcd9ee" strokeWidth="2.5" strokeLinecap="round" />
      </>
    ),
  },
  kandila: {
    width: 50,
    art: (
      <>
        {[
          [4, 46],
          [19, 34],
          [34, 52],
        ].map(([x, y]) => (
          <g key={x}>
            <path d={`M${x + 6} ${y}v-7`} stroke={INK} strokeWidth="1.8" />
            <path d={`M${x + 6} ${y - 22}c5 7 6 9 6 12a6 6 0 0 1-12 0c0-3 1-5 6-12z`} fill={YELLOW} />
            <rect x={x} y={y} width="12" height={100 - y} rx="2" fill="#fff" stroke="#d9c691" strokeWidth="1.5" />
          </g>
        ))}
        <path d="M3 76h44v12H3z" fill={RED} />
      </>
    ),
  },
  baterya: {
    width: 56,
    art: (
      <>
        {[2, 30].map((x) => (
          <g key={x}>
            <rect x={x + 8} y="38" width="8" height="7" rx="1.5" fill="#aab4c0" />
            <rect x={x} y="44" width="24" height="56" rx="3" fill={INK} />
            <path d={`M${x} 47c0-2 1-3 3-3h18c2 0 3 1 3 3v15H${x}z`} fill={YELLOW} />
            <path d={`M${x + 14} 67l-8 12h5l-2 11 9-14h-5l2-9z`} fill={YELLOW} />
          </g>
        ))}
      </>
    ),
  },
  sibuyas: {
    width: 84,
    art: (
      <>
        <path d="M28 52c0-6 2-10 0-16M32 52c1-6 5-9 6-13" fill="none" stroke={GREEN} strokeWidth="4" strokeLinecap="round" />
        <path d="M30 48c4 9 26 12 26 31 0 13-11 21-26 21S4 92 4 79c0-19 22-22 26-31z" fill="#a8476a" />
        <path d="M30 54c-10 12-14 28-6 44M30 54c10 12 14 28 6 44" fill="none" stroke="#d88aa5" strokeWidth="2.5" />
        <path d="M64 62c3 7 17 9 17 22 0 10-7 16-17 16s-17-6-17-16c0-13 14-15 17-22z" fill="#f7efe2" stroke="#d9c691" strokeWidth="1.5" />
        <path d="M64 68c-6 9-8 21-4 31M64 68c6 9 8 21 4 31" fill="none" stroke="#d9c691" strokeWidth="2" />
      </>
    ),
  },
  kuwaderno: {
    width: 66,
    art: (
      <>
        <rect x="2" y="30" width="48" height="70" rx="3" fill={GREEN} />
        <path d="M2 33c0-2 1-3 3-3h7v70H5c-2 0-3-1-3-3z" fill="#1f6b4a" />
        <rect x="19" y="42" width="24" height="17" rx="2" fill={CREAM} />
        <path d="M23 48h16M23 53h10" stroke="#927e69" strokeWidth="2" strokeLinecap="round" />
        <path d="M54 48h9v43l-4.5 9-4.5-9z" fill={YELLOW} />
        <path d="M54 45c0-2 1-3 3-3h3c2 0 3 1 3 3v6h-9z" fill={RED} />
        <path d="m57 96 1.5 4 1.5-4z" fill={INK} />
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

/** `plain` leaves off the words, to stand in for a real product. */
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
