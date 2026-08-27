import { Card } from '@/components/ui/Card'
import { Tabs } from '@/components/ui/Tabs'
import { PageHeader } from '@/components/layout/PageHeader'
import { useUrlState } from '@/hooks/useUrlState'
import { CategoriesTab } from './settings/CategoriesTab'
import { PaymentMethodsTab } from './settings/PaymentMethodsTab'
import { PreferencesTab } from './settings/PreferencesTab'
import { StoreConfigTab } from './settings/StoreConfigTab'
import { UsersPage } from './UsersPage'
import { SuppliersPage } from './SuppliersPage'
import { BackupPage } from './BackupPage'

type SettingsTab = 'categories' | 'payment-methods' | 'store' | 'users' | 'suppliers' | 'backup'

const TABS = [
  { value: 'categories' as const, label: 'Categories' },
  { value: 'payment-methods' as const, label: 'Payment methods' },
  { value: 'store' as const, label: 'Store & Preferences' },
  { value: 'users' as const, label: 'Users & Staff' },
  { value: 'suppliers' as const, label: 'Suppliers' },
  { value: 'backup' as const, label: 'Backup & Restore' },
]

export function SettingsPage() {
  const [tab, setTab] = useUrlState<SettingsTab>('tab', 'categories')

  return (
    <div>
      <PageHeader title="Store Settings" description="Configure categories, payment methods, staff access, and store backups." />
      <Card padding="none">
        <Tabs items={TABS} value={tab} onChange={(v) => setTab(v as SettingsTab)} className="px-4" />
        <div className="p-4">
          {tab === 'categories' && <CategoriesTab />}
          {tab === 'payment-methods' && <PaymentMethodsTab />}
          {tab === 'store' && (
            <div className="flex flex-col gap-6">
              <StoreConfigTab />
              <div className="border-t border-border pt-6">
                <PreferencesTab />
              </div>
            </div>
          )}
          {tab === 'users' && <UsersPage />}
          {tab === 'suppliers' && <SuppliersPage />}
          {tab === 'backup' && <BackupPage />}
        </div>
      </Card>
    </div>
  )
}