import type { ReactNode } from 'react'
import {
  BarChart3,
  Download,
  LayoutDashboard,
  Receipt,
  Repeat,
  Settings,
  Wallet,
  Wallet2,
} from 'lucide-react'

export interface NavItem {
  label: string
  to: string
  icon: ReactNode
}

const icon = (Icon: typeof LayoutDashboard) => <Icon className="size-4.5" aria-hidden="true" />

export const PRIMARY_NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', to: '/dashboard', icon: icon(LayoutDashboard) },
  { label: 'Expenses', to: '/expenses', icon: icon(Receipt) },
  { label: 'Revenue', to: '/revenue', icon: icon(Wallet) },
  { label: 'Recurring', to: '/recurring', icon: icon(Repeat) },
  { label: 'Budgets', to: '/budgets', icon: icon(Wallet2) },
  { label: 'Reports', to: '/reports', icon: icon(BarChart3) },
  { label: 'Export', to: '/export', icon: icon(Download) },
]

export const SECONDARY_NAV_ITEMS: NavItem[] = [
  { label: 'Settings', to: '/settings', icon: icon(Settings) },
]