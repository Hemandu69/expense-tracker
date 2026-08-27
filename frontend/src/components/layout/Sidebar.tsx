import { ChevronsLeft, Wallet } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { useUiStore } from '@/store/uiStore'
import { APP_NAME } from '@/utils/constants'
import { cn } from '@/utils/cn'
import { PRIMARY_NAV_ITEMS, SECONDARY_NAV_ITEMS } from './navConfig'

function NavRow({
  to,
  icon,
  label,
  collapsed,
  onNavigate,
}: {
  to: string
  icon: React.ReactNode
  label: string
  collapsed: boolean
  onNavigate?: () => void
}) {
  return (
    <NavLink
      to={to}
      title={collapsed ? label : undefined}
      onClick={onNavigate}
      className={({ isActive }) =>
        cn(
          'flex items-center gap-3 rounded-sm px-3 py-2.5 text-sm font-medium transition-colors',
          isActive ? 'bg-primary-100 text-primary-900' : 'text-text-secondary hover:bg-surface-alt hover:text-text-primary',
        )
      }
    >
      {icon}
      {!collapsed && <span className="truncate">{label}</span>}
    </NavLink>
  )
}

export function Sidebar({ variant = 'desktop', onNavigate }: { variant?: 'desktop' | 'mobile'; onNavigate?: () => void }) {
  const collapsed = useUiStore((s) => s.sidebarCollapsed) && variant === 'desktop'
  const toggleSidebar = useUiStore((s) => s.toggleSidebar)

  return (
    <nav
      aria-label="Primary"
      className={cn(
        'flex h-full flex-col justify-between border-r border-border bg-surface py-4 transition-[width]',
        collapsed ? 'w-[68px] items-center px-2' : 'w-60 px-3',
      )}
    >
      <div>
        <div className={cn('mb-6 flex items-center gap-2.5 px-2', collapsed && 'justify-center px-0')}>
          <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary-600 text-white shadow-sm">
            <Wallet className="size-4.5" aria-hidden="true" />
          </span>
          {!collapsed && (
            <div>
              <span className="font-bold tracking-tight text-text-primary">{APP_NAME}</span>
            </div>
          )}
        </div>

        <div className={cn('flex flex-col gap-1', collapsed && 'w-full items-center')}>
          {PRIMARY_NAV_ITEMS.map((item) => (
            <NavRow key={item.to} to={item.to} icon={item.icon} label={item.label} collapsed={collapsed} onNavigate={onNavigate} />
          ))}
        </div>
      </div>

      <div className={cn('flex flex-col gap-1 border-t border-border pt-3', collapsed && 'w-full items-center')}>
        {SECONDARY_NAV_ITEMS.map((item) => (
          <NavRow key={item.to} to={item.to} icon={item.icon} label={item.label} collapsed={collapsed} onNavigate={onNavigate} />
        ))}

        {variant === 'desktop' && (
          <button
            type="button"
            onClick={toggleSidebar}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="mt-1 flex items-center gap-3 rounded-sm px-3 py-2 text-sm text-text-tertiary hover:bg-surface-alt hover:text-text-primary"
          >
            <ChevronsLeft className={cn('size-4.5 transition-transform', collapsed && 'rotate-180')} />
            {!collapsed && <span>Collapse</span>}
          </button>
        )}
      </div>
    </nav>
  )
}