import { DashboardOutlined, TeamOutlined } from '@ant-design/icons'
import type { ReactNode } from 'react'

export interface NavItem {
  path: string
  label: string
  icon?: ReactNode
  children?: NavItem[]
}

/**
 * Sidebar menu definition. To add a page:
 *   1. add an entry here
 *   2. add the matching route in router/index.tsx
 */
export const navItems: NavItem[] = [
  { path: '/', label: 'Dashboard', icon: <DashboardOutlined /> },
  { path: '/users', label: 'Users', icon: <TeamOutlined /> },
]
