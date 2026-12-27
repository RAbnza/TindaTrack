import { Link } from 'react-router-dom'
import { BrandMark } from '../../components/BrandMark'
import {
  Cat,
  Good,
  SachetStrip,
  type GoodName,
  type SachetName,
} from '../../components/store/Goods'

const topShelf: GoodName[] = [
  'gatas', 'sardinas', 'candy', 'suka', 'pansit', 'kape', 'cola', 'sabon',
  'sardinas', 'candy', 'gatas', 'suka', 'itlog', 'kape', 'pansit', 'cola',
  'candy', 'sabon', 'sardinas', 'gatas', 'suka', 'kape', 'pansit', 'candy',
]

const bottomShelf: GoodName[] = [
  'cola', 'cola', 'pansit', 'itlog', 'sabon', 'sardinas', 'cola', 'kape',
  'candy', 'suka', 'suka', 'gatas', 'pansit', 'cola', 'cola', 'sardinas',
  'itlog', 'sabon', 'kape', 'candy', 'cola', 'pansit', 'gatas', 'suka',
]

const strips: Array<[SachetName, number]> = [
  ['shampoo', 4], ['kape', 3], ['tsitsirya', 4], ['gatas', 3], ['sabon', 4],
  ['kape', 4], ['shampoo', 3], ['gatas', 4], ['tsitsirya', 3], ['sabon', 3],
]

/** The first screen: a painted signboard over an open sari-sari store. */
export function Storefront() {
  return (
    <div className="lp-front">
      <div className="lp-sign">
        <header className="lp-bar">
          <Link to="/" className="lp-brand">
            <BrandMark />
            TindaTrack
          </Link>
          <Link to="/login" className="lp-bar-link">
            Sign in
          </Link>
        </header>

        <section className="lp-pitch" aria-labelledby="lp-title">
          <h1 id="lp-title">
            Know what’s <span>on the shelf.</span>
          </h1>
          <div className="lp-pitch-row">
            <p>
              TindaTrack keeps a small store’s stock, sales and deliveries in
              one place, so you can see what’s left without counting it all
              again.
            </p>
            <div className="lp-actions">
              <a href="#demo" className="lp-button lp-button-yellow">
                Try the demo
              </a>
              <Link to="/login" className="lp-button lp-button-line">
                Sign in
              </Link>
            </div>
          </div>
        </section>
      </div>

      <div className="lp-store" aria-hidden="true">
        <div className="store-awning" />
        <div className="lp-opening">
          <div className="lp-strips">
            {strips.map(([name, count], index) => (
              <SachetStrip key={index} name={name} count={count} />
            ))}
          </div>
          <div className="lp-open-sign" data-open-sign>
            <span className="lp-open-face" data-face="open">Open</span>
            <span className="lp-open-face" data-face="closed">Sarado</span>
          </div>
          {[topShelf, bottomShelf].map((goods, row) => (
            <div className="store-shelf" key={row}>
              <div className="store-goods">
                {goods.map((name, index) => (
                  <Good key={index} name={name} />
                ))}
              </div>
            </div>
          ))}
          <div className="lp-shutter" data-shutter />
        </div>
        <div className="lp-counter">
          <Cat />
          <span className="lp-notice">Tingi? Yes, one piece is fine.</span>
        </div>
      </div>
    </div>
  )
}
