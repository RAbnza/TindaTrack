import {
  useState,
  type FormEvent,
} from 'react'

import {
  Link,
  useLocation,
} from 'react-router-dom'

import {
  ApiError,
} from '../api/api'

import {
  useAuth,
} from '../auth/useAuth'

import {
  AuthPageLayout,
} from '../components/layout/AuthPageLayout'

import {
  Button,
} from '../components/ui'
import { Input } from '../components/ui/Field'
import { demoAccounts } from '../config/demo-accounts'

export function LoginPage() {
  const {
    login,
  } = useAuth()

  // Set by the "Sign in as owner/staff" links on the landing page.
  const location =
    useLocation()

  const demo =
    demoAccounts.find(
      ({ role }) =>
        role ===
        location.state?.demo,
    )

  const [
    email,
    setEmail,
  ] = useState(
    demo?.email ?? '',
  )

  const [
    password,
    setPassword,
  ] = useState(
    demo?.password ?? '',
  )

  const [
    error,
    setError,
  ] =
    useState<string | null>(
      null,
    )

  const [
    isSubmitting,
    setIsSubmitting,
  ] = useState(false)

  async function handleSubmit(
    event:
      FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault()

    if (isSubmitting) {
      return
    }

    setError(null)
    setIsSubmitting(true)

    try {
      await login({
        email,
        password,
      })
    } catch (error) {
      if (
        error instanceof
        ApiError
      ) {
        setError(
          error.message,
        )
      } else {
        setError(
          'Unable to connect to TindaTrack. Please try again.',
        )
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthPageLayout backLink>
      <h1 className="sign">Sign in</h1>

      <p className="mt-3 mb-6 text-secondary-foreground">
        {demo ? (
          `The demo ${demo.role.toLowerCase()} account is filled in. Press Sign in to look around.`
        ) : (
          <>
            Just looking?{' '}
            <Link to="/#demo" className="auth-link">
              Get a demo login
            </Link>
          </>
        )}
      </p>

      <form
        className="space-y-5"
        onSubmit={
          handleSubmit
        }
      >
        <div>
          <label
            className="mb-2 block text-sm font-medium"
            htmlFor="email"
          >
            Email
          </label>

          <Input
            icon="mail"
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(
              event,
            ) =>
              setEmail(
                event.target
                  .value,
              )
            }
            placeholder="you@example.com"
          />
        </div>

        <div>
          <label
            className="mb-2 block text-sm font-medium"
            htmlFor="password"
          >
            Password
          </label>

          <Input
            icon="lock"
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            value={
              password
            }
            onChange={(
              event,
            ) =>
              setPassword(
                event.target
                  .value,
              )
            }
          />
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-[var(--radius-control)] border border-destructive/20 bg-destructive-soft px-4 py-3 text-sm text-secondary-foreground"
          >
            {error}
          </div>
        )}

        <Button
          type="submit"
          loading={
            isSubmitting
          }
          className="w-full"
        >
          {isSubmitting
            ? 'Signing in...'
            : 'Sign in'}
        </Button>
      </form>
    </AuthPageLayout>
  )
}
