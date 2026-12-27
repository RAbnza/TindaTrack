import type {
  UserRole,
} from '../types/auth'

export type NavigationIcon =
  | 'dashboard'
  | 'inventory'
  | 'sale'
  | 'receiving'
  | 'adjustment'
  | 'products'
  | 'suppliers'
  | 'staff'
  | 'reports'
  | 'movements'
  | 'audit'

export type NavigationItem = {
  label: string
  to: string
  icon: NavigationIcon
  roles: UserRole[]
}

export type NavigationSection = {
  label: string
  items: NavigationItem[]
}

const everyone: UserRole[] = [
  'OWNER',
  'STAFF',
]

const ownerOnly: UserRole[] = [
  'OWNER',
]

export const navigationSections:
  NavigationSection[] = [
    {
      label: 'Main',

      items: [
        {
          label: 'Dashboard',
          to: '/dashboard',
          icon: 'dashboard',
          roles: everyone,
        },
      ],
    },

    {
      label: 'Every day',

      items: [
        {
          label: 'New Sale',
          to: '/sales/new',
          icon: 'sale',
          roles: everyone,
        },

        {
          label: 'Products',
          to: '/products',
          icon: 'products',
          roles: everyone,
        },

        {
          label: 'Receive Stock',
          to: '/receiving',
          icon: 'receiving',
          roles: everyone,
        },

        {
          label: 'Correct Stock',
          to: '/adjustments',
          icon: 'adjustment',
          roles: ownerOnly,
        },
      ],
    },

    {
      label: 'Your store',

      items: [
        {
          label: 'Suppliers',
          to: '/suppliers',
          icon: 'suppliers',
          roles: ownerOnly,
        },

        {
          label: 'Staff',
          to: '/staff',
          icon: 'staff',
          roles: ownerOnly,
        },
      ],
    },

    {
      label: 'Records',

      items: [
        {
          label: 'Reports',
          to: '/reports',
          icon: 'reports',
          roles: ownerOnly,
        },

        {
          label: 'Movements',
          to: '/movements',
          icon: 'movements',
          roles: ownerOnly,
        },

        {
          label: 'Audit',
          to: '/audit',
          icon: 'audit',
          roles: ownerOnly,
        },
      ],
    },
  ]

export function getVisibleNavigation(
  role: UserRole,
): NavigationSection[] {
  return navigationSections
    .map(
      (section) => ({
        ...section,

        items:
          section.items.filter(
            (item) =>
              item.roles.includes(
                role,
              ),
          ),
      }),
    )
    .filter(
      (section) =>
        section.items.length >
        0,
    )
}