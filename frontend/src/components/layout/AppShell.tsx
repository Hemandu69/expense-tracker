import { Outlet } from 'react-router-dom'
import { X } from 'lucide-react'
import { ToastViewport } from '@/components/ui/Toast'
import { useUiStore } from '@/store/uiStore'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'

export function AppShell() {
  const mobileNavOpen = useUiStore((s) => s.mobileNavOpen)
  const setMobileNavOpen = useUiStore((s) => s.setMobileNavOpen)

  return (
    <div className="flex h-screen overflow-hidden bg-bg">
      <div className="hidden lg:block">
        <Sidebar />
      </div>

      {mobileNavOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div className="absolute inset-0 bg-primary-900/30" onClick={() => setMobileNavOpen(false)} aria-hidden="true" />
          <div className="relative z-10 h-full">
            <Sidebar variant="mobile" onNavigate={() => setMobileNavOpen(false)} />
          </div>
          <button
            type="button"
            aria-label="Close navigation"
            className="absolute right-4 top-4 flex size-9 items-center justify-center rounded-sm bg-surface text-text-primary shadow-md"
            onClick={() => setMobileNavOpen(false)}
          >
            <X className="size-5" />
          </button>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar />
        <main className="flex-1 overflow-y-auto px-4 py-6 sm:px-6 lg:px-gutter-desktop">
          <div className="mx-auto max-w-[1400px]">
            <Outlet />
          </div>
        </main>
      </div>

      <ToastViewport />
    </div>
  )
}
