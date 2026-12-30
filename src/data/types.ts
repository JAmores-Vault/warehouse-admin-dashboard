export interface Supplier {
  id: string
  name: string
  contactName: string
  email: string
  phone: string
}

export interface Product {
  id: string
  name: string
  category: string
  startingStock: number
  /** Stock at or below this number counts as low. */
  reorderLevel: number
}

export const SHIPMENT_STATUSES = ['Ordered', 'In transit', 'Received'] as const

export type ShipmentStatus = (typeof SHIPMENT_STATUSES)[number]

/** Everything the visitor fills in. Dates are YYYY-MM-DD, so they also sort as text. */
export interface ShipmentDetails {
  supplierId: string
  productId: string
  quantity: number
  status: ShipmentStatus
  expectedDate: string
  /** Set only when the status is Received. */
  receivedDate?: string
}

export interface Shipment extends ShipmentDetails {
  id: string
}

export const MEETING_TITLE_MAX_LENGTH = 80

/** Everything the visitor fills in. Times are local, with no time zone. */
export interface MeetingDetails {
  title: string
  /** YYYY-MM-DD */
  date: string
  /** HH:mm on a quarter hour. */
  startTime: string
  /** HH:mm on a quarter hour, later than the start. */
  endTime: string
  supplierId?: string
  notes?: string
}

export interface Meeting extends MeetingDetails {
  id: string
}
