import { Link } from 'react-router-dom'
import { AppIcon } from '../../components/AppIcon'
import { Good, type GoodName } from '../../components/store/Goods'

const goods: GoodName[] = [
  'candy', 'cola', 'cola', 'pansit', 'gatas', 'suka', 'sardinas', 'kape',
  'itlog', 'sabon', 'cola', 'candy', 'pansit', 'gatas', 'sardinas', 'suka',
  'kape', 'cola', 'itlog', 'candy', 'sabon', 'pansit', 'gatas', 'cola',
]

/** The end of the page: the shutter comes down with the footer painted on it. */
export function ClosingShutter() {
  return (
    <footer className="lp-closing" data-closing>
      <div className="lp-closing-store" aria-hidden="true">
        <div className="store-shelf">
          <div className="store-goods">
            {goods.map((name, index) => (
              <Good key={index} name={name} />
            ))}
          </div>
        </div>
      </div>
      <div className="lp-closing-shutter" data-closing-shutter>
        <p className="lp-salamat">
          <span lang="fil">Salamat!</span> Come again.
        </p>
        <Link to="/login" className="lp-button lp-button-yellow">
          Sign in
        </Link>
        <div className="lp-credits">
          <p>TindaTrack, inventory and sales for small stores</p>
          <a href="https://github.com/RAbnza" target="_blank" rel="noopener noreferrer">
            <AppIcon name="github" />
            Built by RAbnza
            <span className="sr-only"> on GitHub (opens in a new tab)</span>
          </a>
        </div>
      </div>
    </footer>
  )
}
