import { LogOut, Menu, User as UserIcon } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Avatar } from '@/components/ui/Avatar'
import { DropdownMenu } from '@/components/ui/DropdownMenu'
import { IconButton } from '@/components/ui/IconButton'
import { Switch } from '@/components/ui/Switch'
import { useLogout } from '@/hooks/useAuth'
import { useAuthStore } from '@/store/authStore'
import { useDevStore } from '@/store/devStore'
import { useUiStore } from '@/store/uiStore'

export function Topbar() {
  const user = useAuthStore((s) => s.user)
  const setMobileNavOpen = useUiStore((s) => s.setMobileNavOpen)
  const simulateErrors = useDevStore((s) => s.simulateErrors)
  const toggleSimulateErrors = useDevStore((s) => s.toggleSimulateErrors)
  const logout = useLogout()
  const navigate = useNavigate()

  return (
    <header className="flex h-16 shrink-0 items-center justify-between gap-3 border-b border-border bg-surface px-4 sm:px-6">
      <IconButton aria-label="Open navigation" className="lg:hidden" onClick={() => setMobileNavOpen(true)}>
        <Menu className="size-5" />
      </IconButton>
      <div className="flex-1" />
      {import.meta.env.DEV && (
        <Switch
          label="Simulate errors"
          labelPosition="left"
          checked={simulateErrors}
          onChange={toggleSimulateErrors}
          className="hidden sm:inline-flex"
        />
      )}
      <DropdownMenu
        align="right"
        trigger={
          <button type="button" className="flex items-center gap-2 rounded-sm p-1 hover:bg-surface-alt">
            <Avatar name={user?.name ?? 'Guest'} size="sm" />
            <span className="hidden text-sm font-medium text-text-primary sm:inline">{user?.name ?? 'Guest'}</span>
          </button>
        }
        items={[
          { label: 'Account', icon: <UserIcon className="size-4" />, onSelect: () => navigate('/account') },
          { label: 'Sign out', icon: <LogOut className="size-4" />, onSelect: () => logout.mutate(), destructive: true },
        ]}
      />
    </header>
  )
}
