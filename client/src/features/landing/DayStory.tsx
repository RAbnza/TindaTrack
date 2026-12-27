import { AppIcon } from '../../components/AppIcon'
import {
  CLOSING_STOCK,
  DAY,
  PEAK_STOCK,
  START_STOCK,
  signed,
  stockAfter,
} from './day'
import { ColaBottle } from '../../components/store/Goods'

const PER_ROW = 9
const PRICE = 75
const SOLD = 3

const tags = [
  { label: 'Opening', value: String(START_STOCK) },
  ...DAY.slice(0, -1).map(({ tag, change }) => ({
    label: tag,
    value: signed(change),
  })),
  { label: 'Left', value: `= ${CLOSING_STOCK}` },
]

/** One shelf of cola. Every bottle drawn is one unit of stock. */
function ShelfScene() {
  return (
    <svg className="lp-scene" viewBox="0 0 640 560" preserveAspectRatio="xMidYMax">
      <defs>
        <clipPath id="store-shelf-inside">
          <rect x="48" y="112" width="544" height="304" />
        </clipPath>
      </defs>

      {/* The product's sign and its count. */}
      <path d="M190 96V60M450 96V60" stroke="#d9c691" strokeWidth="4" />
      <rect x="150" y="6" width="340" height="72" rx="8" fill="#fff6e3" />
      <text x="172" y="53" fontSize="30" fill="#2a1a14" className="store-label">
        Cola 1L
      </text>
      <text
        x="468"
        y="60"
        fontSize="52"
        fill="#c8322b"
        textAnchor="end"
        className="store-label"
        data-count
      >
        {CLOSING_STOCK}
      </text>

      {/* The cabinet. */}
      <rect x="32" y="96" width="576" height="336" fill="#3157a0" />
      <rect x="48" y="112" width="544" height="304" fill="#f3e3c3" />
      <g clipPath="url(#store-shelf-inside)">
        <circle cx="320" cy="112" r="210" fill="#ffd873" opacity=".55" data-glow />
        {Array.from({ length: PEAK_STOCK }, (_, i) => (
          <g
            key={i}
            transform={`translate(${82 + (i % PER_ROW) * 59.5} ${i < PER_ROW ? 252 : 404})`}
          >
            <g
              className="lp-bottle"
              data-bottle
              data-gone={i >= CLOSING_STOCK ? '' : undefined}
            >
              <ColaBottle />
            </g>
          </g>
        ))}
        <g transform="translate(379 404)">
          <g className="lp-bottle lp-hidden" data-shards>
            <path d="M-30 0c4-9 62-9 72 0z" fill="#b4574a" />
            <path d="m-22 0 7-24 9 24zM0 0l12-17 7 17zM22 0l5-11 8 11z" fill="#5b211b" />
          </g>
        </g>
        <rect x="48" y="252" width="544" height="12" fill="#a8713d" />
        <rect x="48" y="404" width="544" height="12" fill="#a8713d" />
        {/* The receipt prints up from the counter, where the sold bottles stood. */}
        <g className="lp-hidden" data-receipt>
          <path
            d="M424 416V270l8 7 8-7 8 7 8-7 8 7 8-7 8 7 8-7 8 7 8-7 8 7 8-7 8 7 8-7 8 7 8-7 8 7 8-7 8 7v139z"
            fill="#fff"
          />
          <g className="lp-receipt-text" fill="#2a1a14" fontSize="17">
            <text x="438" y="306">Cola 1L</text>
            <text x="438" y="328">{SOLD} × ₱{PRICE}</text>
            <path d="M438 341h134" stroke="#2a1a14" strokeDasharray="5 4" />
            <text x="438" y="364" fontWeight="700">Total</text>
            <text x="572" y="364" fontWeight="700" textAnchor="end">₱{SOLD * PRICE}</text>
            <text x="438" y="390">Cash</text>
          </g>
        </g>
      </g>
      <path d="M320 96v24" stroke="#2a1a14" strokeWidth="3" />
      <circle cx="320" cy="130" r="11" fill="#fff0b8" stroke="#2a1a14" strokeWidth="2" />

      {/* The counter, where the day's changes are pinned up as they happen. */}
      <rect x="-1000" y="432" width="2640" height="16" fill="#a8713d" />
      <rect x="-1000" y="448" width="2640" height="113" fill="#1f6b4a" />
      {tags.map(({ label, value }, i) => (
        <g key={label} transform={`translate(${16 + i * 123} 466)`}>
          <g className="lp-tag" data-tag>
            <rect
              width="116"
              height="78"
              rx="5"
              fill={i === tags.length - 1 ? '#f7b82d' : '#fff6e3'}
            />
            <text x="58" y="25" fontSize="17" fill="#2a1a14" textAnchor="middle" className="lp-tag-label">
              {label}
            </text>
            <text x="58" y="62" fontSize="34" fill="#2a1a14" textAnchor="middle" className="store-label">
              {value}
            </text>
          </g>
        </g>
      ))}
    </svg>
  )
}

export function DayStory() {
  return (
    <section className="lp-day" aria-labelledby="lp-day-title" data-day>
      <div className="lp-stage" aria-hidden="true" data-stage>
        <span className="lp-sun" data-sun />
        <span className="lp-moon" data-moon />
        <ShelfScene />
      </div>

      <div className="lp-steps">
        <div className="lp-day-intro">
          <h2 id="lp-day-title">One shelf, from opening to closing</h2>
          <p>
            Every bottle you see is one in stock. Nobody types over the number.
            It only moves when someone records a delivery, a sale or a
            correction.
          </p>
        </div>
        <ol>
          {DAY.map(({ time, title, text, change }, i) => (
            <li key={time} className="lp-step" data-step>
              <p className="lp-time">{time}</p>
              <h3>{title}</h3>
              <p>{text}</p>
              <p className="lp-step-count">
                {change === 0 ? (
                  <strong>{CLOSING_STOCK}</strong>
                ) : (
                  <>
                    <span>{stockAfter(i)}</span>
                    <AppIcon name="arrow-right" />
                    <span className="sr-only">to</span>
                    <strong>{stockAfter(i + 1)}</strong>
                  </>
                )}{' '}
                on the shelf
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
