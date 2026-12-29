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
  placeholder('/shipments', 'Shipments', TruckOutlined, 'Incoming shipments will be listed here.'),
  placeholder('/shipments/new', 'Log Shipment', FormOutlined, 'The form for logging a shipment will appear here.'),
  placeholder('/inventory', 'Inventory', InboxOutlined, 'Current stock will be listed here.'),
  placeholder('/suppliers', 'Suppliers', ShopOutlined, 'Suppliers will be listed here.'),
  placeholder('/calendar', 'Calendar', CalendarOutlined, 'Meetings will appear here.'),
  placeholder('/faq', 'FAQ', QuestionCircleOutlined, 'Answers to common questions will appear here.'),
]
