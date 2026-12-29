import dayjs, { type Dayjs } from 'dayjs'
import { toIsoDate } from '../data/dates'
import type { ShipmentDetails } from '../data/types'

/** The same details, with dates in the form Ant Design's date picker uses. */
export interface ShipmentFormValues extends Omit<ShipmentDetails, 'expectedDate' | 'receivedDate'> {
  expectedDate: Dayjs
  receivedDate?: Dayjs
}

export function toFormValues({ expectedDate, receivedDate, ...rest }: ShipmentDetails): ShipmentFormValues {
  return {
    ...rest,
    expectedDate: dayjs(expectedDate),
    ...(receivedDate ? { receivedDate: dayjs(receivedDate) } : {}),
  }
}

export function toShipmentDetails({ expectedDate, receivedDate, ...rest }: ShipmentFormValues): ShipmentDetails {
  return {
    ...rest,
    expectedDate: toIsoDate(expectedDate),
    ...(rest.status === 'Received' && receivedDate ? { receivedDate: toIsoDate(receivedDate) } : {}),
  }
}
