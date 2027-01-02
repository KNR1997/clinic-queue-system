import { CalendarOutlined, IdcardOutlined, TeamOutlined } from '@ant-design/icons'
import type { ReactNode } from 'react'

export interface NavItem {
  path: string
  label: string
  icon: ReactNode
}

/** Sidebar menu for each staff role. Every path also needs a route in router/index.tsx. */
export const receptionNav: NavItem[] = [
  { path: '/reception', label: 'Reception', icon: <TeamOutlined /> },
]
export const doctorNav: NavItem[] = [
  { path: '/doctor', label: 'My queue', icon: <CalendarOutlined /> },
]
export const adminNav: NavItem[] = [
  { path: '/admin/staff', label: 'Staff', icon: <IdcardOutlined /> },
]
