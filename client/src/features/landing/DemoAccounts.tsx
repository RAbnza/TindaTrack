import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AppIcon } from '../../components/AppIcon'

/* Shared on purpose: the same two demo accounts the README publishes. */
const accounts = [
  {
    role: 'Owner',
    email: 'abainzarendel11@gmail.com',
    password: 'qwerty12345',
    can: [
      'Everything staff can do',
      'Manage products, suppliers and staff',
      'Correct the stock, with a reason',
      'See daily sales, stock movements and audit history',
    ],
  },
  {
    role: 'Staff',
    email: 'staff01@gmail.com',
    password: 'staff012345',
    can: [
      'Record sales and print receipts',
      'Receive deliveries',
      'Check what’s in stock',
    ],
  },
]

function CopyValue({ label, value }: { label: string; value: string }) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle')
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  async function copy() {
    let next: 'copied' | 'failed' = 'copied'
    try {
      await navigator.clipboard.writeText(value)
    } catch {
      next = 'failed'
    }
    setStatus(next)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setStatus('idle'), 2500)
  }

  return (
    <div className="lp-credential">
      <dt>{label.split(' ')[1]}</dt>
      <dd>
        <code>{value}</code>
        <button type="button" onClick={() => void copy()} aria-label={`Copy ${label}`}>
          {status === 'copied' ? 'Copied' : status === 'failed' ? 'Can’t copy' : 'Copy'}
        </button>
        <span className="sr-only" role="status">
          {status === 'copied' && `${label} copied`}
          {status === 'failed' && `Couldn’t copy the ${label}. Select it instead.`}
        </span>
      </dd>
    </div>
  )
}

export function DemoAccounts() {
  return (
    <section id="demo" className="lp-demo" aria-labelledby="lp-demo-title" data-demo>
      <div className="lp-demo-head">
        <h2 id="lp-demo-title">Come in and look around</h2>
        <p>
          Pick up a tag and sign in with it. The owner runs the store, and staff
          see only what they need for the day.
        </p>
      </div>

      <div className="lp-tags">
        {accounts.map(({ role, email, password, can }) => (
          <article key={role} className="lp-id" data-role={role} data-id-tag>
            <h3>{role}</h3>
            <ul>
              {can.map((item) => (
                <li key={item}>
                  <AppIcon name="check" />
                  {item}
                </li>
              ))}
            </ul>
            <dl>
              <CopyValue label={`${role} email`} value={email} />
              <CopyValue label={`${role} password`} value={password} />
            </dl>
            <Link to="/login" className="lp-button lp-button-blue">
              Sign in as {role.toLowerCase()}
            </Link>
          </article>
        ))}
      </div>

      <p className="lp-demo-note">
        Everyone shares this demo, so use sample data only. These passwords work
        only here. The owner’s email is real, but this isn’t its password.
      </p>
    </section>
  )
}
