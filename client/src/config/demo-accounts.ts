/*
 * Shared on purpose: the two accounts of the live demo, as published in the
 * README. A local database has the ones from server/src/db/seed-dev.ts instead.
 */
const logins =
  import.meta.env.MODE === 'development'
    ? {
        owner: { email: 'owner@tindatrack.dev', password: 'Owner123!' },
        staff: { email: 'staff@tindatrack.dev', password: 'Staff123!' },
      }
    : {
        owner: { email: 'abainzarendel11@gmail.com', password: 'qwerty12345' },
        staff: { email: 'staff01@gmail.com', password: 'staff012345' },
      }

export const demoAccounts = [
  {
    role: 'Owner',
    ...logins.owner,
    can: [
      'Everything staff can do',
      'Manage products, suppliers and staff',
      'Correct the stock, with a reason',
      'See daily sales, stock movements and audit history',
    ],
  },
  {
    role: 'Staff',
    ...logins.staff,
    can: [
      'Record sales and print receipts',
      'Receive deliveries',
      'Check what’s in stock',
    ],
  },
]
