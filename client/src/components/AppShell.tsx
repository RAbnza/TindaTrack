import {
  useCallback,
  useEffect,
  useState,
  type ReactNode,
} from 'react'

import {
  Link,
  NavLink,
  useLocation,
} from 'react-router-dom'

import {
  useAuth,
} from '../auth/useAuth'

import {
  getVisibleNavigation,
} from '../config/navigation'

import type {
  UserRole,
} from '../types/auth'

import {
  AppIcon,
} from './AppIcon'

import {
  BrandMark,
} from './BrandMark'

import {
  PanelSheet,
} from './layout/PanelSheet'

import {
  WorkspaceInspector,
} from './layout/WorkspaceInspector'

import {
  WorkspaceProvider,
} from './layout/WorkspaceProvider'

import {
  useWorkspaceInspector,
} from './layout/useWorkspaceInspector'

import {
  Button,
  ConfirmationDialog,
} from './ui'

type AppShellProps = {
  children: ReactNode
}

type NavigationProps = {
  role: UserRole
  onNavigate?: () => void
}

function Navigation({
  role,
  onNavigate,
}: NavigationProps) {
  const visibleNavigation =
    getVisibleNavigation(
      role,
    )

  return (
    <nav
      aria-label="Main navigation"
      className="space-y-5"
    >
      {visibleNavigation.map(
        (section) => (
          <section
            key={
              section.label
            }
          >
            <h2 className="mb-1 px-3 text-caption text-muted-foreground">
              {
                section.label
              }
            </h2>

            <div className="space-y-1">
              {section.items.map(
                (item) => (
                  <NavLink
                    key={
                      item.to
                    }
                    to={
                      item.to
                    }
                    onClick={
                      onNavigate
                    }
                    className="nav-link"
                  >
                    <AppIcon
                      name={
                        item.icon
                      }
                    />

                    <span className="truncate">
                      {
                        item.label
                      }
                    </span>
                  </NavLink>
                ),
              )}
            </div>
          </section>
        ),
      )}
    </nav>
  )
}

function ShellLayout({
  children,
}: AppShellProps) {
  const {
    user,
    logout,
  } = useAuth()

  const location =
    useLocation()

  const [
    mobileMenuOpen,
    setMobileMenuOpen,
  ] = useState(false)

  const [
    signOutOpen,
    setSignOutOpen,
  ] = useState(false)

  const {
    selectedProduct,
    inspectorOpen,
    setInspectorOpen,
    setSummaryTarget,
  } =
    useWorkspaceInspector()

  const closeNavigation =
    useCallback(
      () =>
        setMobileMenuOpen(
          false,
        ),
      [],
    )

  const closeInspector =
    useCallback(
      () =>
        setInspectorOpen(
          false,
        ),
      [
        setInspectorOpen,
      ],
    )

  useEffect(() => {
    document
      .getElementById(
        'workspace-content',
      )
      ?.focus({
        preventScroll:
          true,
      })
  }, [
    location.pathname,
  ])

  // Opening the side panel makes the page narrower, which can move the
  // picked product out of view.
  const selectedId =
    selectedProduct?.id

  useEffect(() => {
    if (selectedId === undefined) {
      return
    }

    document
      .querySelector(
        '#workspace-content [data-selected="true"]',
      )
      ?.scrollIntoView?.({
        block: 'nearest',
      })
  }, [selectedId])

  if (!user) {
    return null
  }

  const isTransaction = ['/sales/new', '/receiving', '/adjustments'].includes(location.pathname)

  const hasPanel =
    isTransaction ||
    selectedProduct !== null

  const isOwner =
    user.role ===
    'OWNER'

  const initial =
    user.name
      .trim()
      .charAt(0)
      .toUpperCase()

  function openSignOut() {
    setMobileMenuOpen(
      false,
    )

    setSignOutOpen(
      true,
    )
  }

  function signOut() {
    setSignOutOpen(
      false,
    )

    logout()

    /*
     * Explicit sign-out leaves the
     * authenticated application entirely.
     *
     * Using a full location replacement
     * avoids RequireAuth racing the
     * client-side route change and
     * sending the user to /login.
     *
     * RootRoute will then render the
     * LandingPage for a configured,
     * unauthenticated store.
     */
    window.location.replace(
      '/',
    )
  }

  const account = (
    <div className="border-t border-border p-4">
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-ui font-semibold text-primary-foreground"
        >
          {initial}
        </span>

        <div className="min-w-0">
          <p className="truncate text-ui font-medium">
            {
              user.name
            }
          </p>

          <p className="mt-0.5 text-caption text-muted-foreground">
            {isOwner
              ? 'Store owner'
              : 'Staff member'}
          </p>
        </div>
      </div>

      <Button
        variant="ghost"
        className="mt-3 w-full justify-start text-ui text-muted-foreground"
        onClick={
          openSignOut
        }
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          className="size-4"
        >
          <path
            d="M10 5H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h4m4-12 4 4-4 4m4-4H9"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        Sign out
      </Button>
    </div>
  )

  const inspector =
    selectedProduct && (
      <WorkspaceInspector
        product={
          selectedProduct
        }
        role={
          user.role
        }
      />
    )

  return (
    <div className="application-root">
      <a
        href="#workspace-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-card focus:px-4 focus:py-3 focus:text-primary focus:ring-2 focus:ring-ring"
      >
        Skip to page content
      </a>

      <div className="app-shell">
        <header className="shell-header">
          <div className="shell-brand">
            <BrandMark />

            <p className="sign truncate text-xl">
              TindaTrack
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-1 sm:gap-3">
            <Link
              to="/sales/new"
              className="button-yellow max-[23rem]:hidden"
            >
              <AppIcon
                name="sale"
              />

              New Sale
            </Link>

            <button
              type="button"
              aria-label="Open navigation menu"
              aria-haspopup="dialog"
              onClick={() =>
                setMobileMenuOpen(
                  true,
                )
              }
              className="on-sign flex size-11 cursor-pointer items-center justify-center rounded-md md:hidden"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                className="size-6"
              >
                <path
                  d="M5 7h14M5 12h14M5 17h14"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>
        </header>

        <div
          className="shell-awning"
          aria-hidden="true"
        >
          <div className="store-awning" />
        </div>

        <div
          className="shell-body"
          data-panel={hasPanel}
        >
          <aside
            className="shell-navigation"
            aria-label="Store navigation"
          >
            <div className="min-h-0 flex-1 overflow-y-auto px-3 pt-5 pb-3">
              <Navigation
                role={
                  user.role
                }
              />
            </div>

            {account}
          </aside>

          <div className="workspace-canvas">
            <div
              id="workspace-content"
              tabIndex={-1}
              className="min-w-0 outline-none"
            >
              {children}
            </div>
          </div>

          {hasPanel && (
            <aside
              className="shell-inspector"
              aria-label={
                isTransaction
                  ? 'Transaction summary panel'
                  : 'Product details'
              }
            >
              {isTransaction ? (
                <div ref={setSummaryTarget} />
              ) : (
                inspector
              )}
            </aside>
          )}
        </div>
      </div>

      <PanelSheet
        open={
          mobileMenuOpen
        }
        title="Navigation"
        side="left"
        collapseAt={768}
        onClose={
          closeNavigation
        }
      >
        <div className="flex min-h-full flex-col">
          <div className="flex items-center gap-3 border-b border-border p-4">
            <BrandMark />

            <span className="sign text-xl">
              TindaTrack
            </span>
          </div>

          <div className="flex-1 p-3">
            <Navigation
              role={
                user.role
              }
              onNavigate={
                closeNavigation
              }
            />
          </div>

          {account}
        </div>
      </PanelSheet>

      {!isTransaction && (
        <PanelSheet
          open={inspectorOpen}
          title="Product details"
          side="right"
          collapseAt={1280}
          onClose={closeInspector}
        >
          {inspector}
        </PanelSheet>
      )}

      <ConfirmationDialog
        open={
          signOutOpen
        }
        title="Sign out?"
        description="You will need to sign in again to continue."
        confirmLabel="Sign out"
        variant="danger"
        onConfirm={
          signOut
        }
        onCancel={() =>
          setSignOutOpen(
            false,
          )
        }
      />
    </div>
  )
}

export function AppShell({
  children,
}: AppShellProps) {
  const {
    pathname,
  } = useLocation()

  return (
    <WorkspaceProvider
      key={
        pathname
      }
    >
      <ShellLayout>
        {children}
      </ShellLayout>
    </WorkspaceProvider>
  )
}
