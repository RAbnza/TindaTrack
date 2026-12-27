import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { BrandMark } from '../BrandMark'
import {
  Good,
  SachetStrip,
  type GoodName,
  type SachetName,
} from '../store/Goods'

const goods: GoodName[] = [
  'gatas', 'cola', 'cola', 'pansit', 'sabon', 'suka', 'kape', 'sardinas',
  'candy', 'shampoo', 'itlog', 'bigas', 'cola', 'pansit', 'gatas', 'sardinas',
  'candy', 'kape', 'suka', 'cola', 'sabon', 'itlog', 'pansit', 'bigas',
]

const strips: Array<Array<[SachetName, number]>> = [
  [['shampoo', 5], ['kape', 4], ['tsitsirya', 6], ['gatas', 4]],
  [['sabon', 5], ['gatas', 6], ['kape', 4], ['shampoo', 5]],
]

type AuthPageLayoutProps = {
  children: ReactNode
  /** The page to go back to. Setup has none: nothing exists before it. */
  backLink?: boolean
}

/** The store window, with the page's form hanging in it on a tag. */
export function AuthPageLayout({ children, backLink }: AuthPageLayoutProps) {
  const brand = (
    <>
      <BrandMark />
      TindaTrack
    </>
  )

  return (
    <div className="auth">
      <header className="auth-sign">
        {backLink ? (
          <Link to="/" className="auth-brand sign on-sign">
            {brand}
          </Link>
        ) : (
          <p className="auth-brand sign">{brand}</p>
        )}
        {backLink && (
          <Link
            to="/"
            className="on-sign flex min-h-11 items-center font-semibold underline underline-offset-4"
          >
            Back to home
          </Link>
        )}
      </header>

      <div className="auth-store">
        <div className="store-awning" />
        <div className="auth-strips" aria-hidden="true">
          {strips.map((side, index) => (
            <div key={index}>
              {side.map(([name, count]) => (
                <SachetStrip key={name} name={name} count={count} />
              ))}
            </div>
          ))}
        </div>

        <main className="auth-tag store-tag">{children}</main>

        <div className="auth-counter" aria-hidden="true">
          <div className="store-shelf">
            <div className="store-goods">
              {goods.map((name, index) => (
                <Good key={index} name={name} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
