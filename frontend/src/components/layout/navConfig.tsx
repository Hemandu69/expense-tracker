import type { ReactNode } from 'react'
import {
  Archive,
  BarChart3,
  Boxes,
  LayoutDashboard,
  LineChart,
  Receipt,
  Repeat,
  Settings,
  ShieldCheck,
  Truck,
  Upload,
  Wallet,
  Wallet2,
} from 'lucide-react'

export interface NavItem {
  label: string
  to: string
  icon: ReactNode
}

export interface NavGroup {
  label: string
  items: NavItem[]
}

const icon = (Icon: typeof LayoutDashboard) => <Icon className="size-4.5" aria-hidden="true" />

export const NAV_STANDALONE: NavItem = { label: 'Dashboard', to: '/dashboard', icon: icon(LayoutDashboard) }

export const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Finance',
    items: [
      { label: 'Expenses', to: '/expenses', icon: icon(Receipt) },
      { label: 'Revenue', to: '/revenue', icon: icon(Wallet) },
      { label: 'Recurring', to: '/recurring', icon: icon(Repeat) },
      { label: 'Budgets', to: '/budgets', icon: icon(Wallet2) },
    ],
  },
  {
    label: 'Business',
    items: [
      { label: 'Suppliers', to: '/suppliers', icon: icon(Truck) },
      { label: 'Inventory', to: '/inventory', icon: icon(Boxes) },
    ],
  },
  {
    label: 'Insights',
    items: [
      { label: 'Reports', to: '/reports', icon: icon(BarChart3) },
      { label: 'Analytics', to: '/analytics', icon: icon(LineChart) },
      { label: 'Export', to: '/export', icon: icon(Upload) },
    ],
  },
  {
    label: 'Administration',
    items: [
      { label: 'Users', to: '/users', icon: icon(ShieldCheck) },
      { label: 'Settings', to: '/settings', icon: icon(Settings) },
      { label: 'Backup', to: '/backup', icon: icon(Archive) },
    ],
  },
]
