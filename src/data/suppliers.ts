import type { Supplier } from './types'

/** Made-up companies. The phone numbers and email domains are reserved for examples. */
export const SUPPLIERS: readonly Supplier[] = [
  {
    id: 'northwind-packaging',
    name: 'Northwind Packaging',
    contactName: 'Dana Whitfield',
    email: 'orders@northwind-packaging.example',
    phone: '555-0110',
  },
  {
    id: 'harbor-safety',
    name: 'Harbor Safety Supply',
    contactName: 'Marcus Bell',
    email: 'sales@harbor-safety.example',
    phone: '555-0121',
  },
  {
    id: 'summit-tools',
    name: 'Summit Tools',
    contactName: 'Priya Raman',
    email: 'accounts@summit-tools.example',
    phone: '555-0134',
  },
  {
    id: 'brightline-electrical',
    name: 'Brightline Electrical',
    contactName: 'Owen Castillo',
    email: 'orders@brightline-electrical.example',
    phone: '555-0147',
  },
  {
    id: 'clearwater-cleaning',
    name: 'Clearwater Cleaning Co.',
    contactName: 'Lena Fischer',
    email: 'hello@clearwater-cleaning.example',
    phone: '555-0158',
  },
]

export function findSupplier(id: unknown): Supplier | undefined {
  return SUPPLIERS.find((supplier) => supplier.id === id)
}
