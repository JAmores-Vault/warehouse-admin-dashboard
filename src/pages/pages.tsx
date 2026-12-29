import {
  CalendarOutlined,
  DashboardOutlined,
  FormOutlined,
  InboxOutlined,
  QuestionCircleOutlined,
  ShopOutlined,
  TruckOutlined,
} from '@ant-design/icons'
import type { ComponentType, ReactNode } from 'react'
import { InventoryPage } from '../inventory/InventoryPage'
import { LogShipmentPage } from '../shipments/LogShipmentPage'
import { ShipmentsPage } from '../shipments/ShipmentsPage'
import { SuppliersPage } from '../suppliers/SuppliersPage'
import { PlaceholderPage } from './PlaceholderPage'

export interface AppPage {
  path: string
  title: string
  Icon: ComponentType<{ 'aria-hidden'?: boolean }>
  element: ReactNode
}

function placeholder(path: string, title: string, Icon: AppPage['Icon'], description: string): AppPage {
  return { path, title, Icon, element: <PlaceholderPage title={title} description={description} /> }
}

/** Every page in the app, in navigation order. Routes and the sidebar both use this list. */
export const PAGES: readonly AppPage[] = [
  placeholder('/', 'Dashboard', DashboardOutlined, 'Stock and delivery charts will appear here.'),
  { path: '/shipments', title: 'Shipments', Icon: TruckOutlined, element: <ShipmentsPage /> },
  { path: '/shipments/new', title: 'Log Shipment', Icon: FormOutlined, element: <LogShipmentPage /> },
  { path: '/inventory', title: 'Inventory', Icon: InboxOutlined, element: <InventoryPage /> },
  { path: '/suppliers', title: 'Suppliers', Icon: ShopOutlined, element: <SuppliersPage /> },
  placeholder('/calendar', 'Calendar', CalendarOutlined, 'Meetings will appear here.'),
  placeholder('/faq', 'FAQ', QuestionCircleOutlined, 'Answers to common questions will appear here.'),
]
