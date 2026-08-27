import { LogOut, Menu, Settings, User as UserIcon } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Avatar } from '@/components/ui/Avatar'
import { DropdownMenu } from '@/components/ui/DropdownMenu'
import { IconButton } from '@/components/ui/IconButton'
import { useLogout } from '@/hooks/useAuth'
import { useAuthStore } from '@/store/authStore'
import { useUiStore } from '@/store/uiStore'

export function Topbar() {
  const user = useAuthStore((s) => s.user)
  const setMobileNavOpen = useUiStore((s) => s.setMobileNavOpen)
  const logout = useLogout()
  const navigate = useNavigate()

  return (
    <header className="flex h-16 shrink-0 items-center justify-between gap-3 border-b border-border bg-surface px-4 sm:px-6">
      <IconButton aria-label="Open navigation" className="lg:hidden" onClick={() => setMobileNavOpen(true)}>
        <Menu className="size-5" />
      </IconButton>
      <div className="flex-1" />
      <DropdownMenu
        align="right"
        trigger={
          <button type="button" className="flex items-center gap-2.5 rounded-sm p-1.5 hover:bg-surface-alt">
            <Avatar name={user?.name ?? 'Store Owner'} size="sm" />
            <div className="hidden text-left sm:block">
              <p className="text-sm font-medium leading-none text-text-primary">{user?.name ?? 'Store Owner'}</p>
              <p className="text-xs text-text-tertiary capitalize">{user?.role ?? 'Owner'}</p>
            </div>
          </button>
        }
        items={[
          { label: 'Settings', icon: <Settings className="size-4" />, onSelect: () => navigate('/settings') },
          { label: 'Account', icon: <UserIcon className="size-4" />, onSelect: () => navigate('/account') },
          { label: 'Sign out', icon: <LogOut className="size-4" />, onSelect: () => logout.mutate(), destructive: true },
        ]}
      />
    </header>
  )
}