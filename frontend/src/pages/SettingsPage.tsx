import { Card } from '@/components/ui/Card'
import { Tabs } from '@/components/ui/Tabs'
import { PageHeader } from '@/components/layout/PageHeader'
import { useUrlState } from '@/hooks/useUrlState'
import { CategoriesTab } from './settings/CategoriesTab'
import { PaymentMethodsTab } from './settings/PaymentMethodsTab'
import { PreferencesTab } from './settings/PreferencesTab'
import { StoreConfigTab } from './settings/StoreConfigTab'

type SettingsTab = 'store' | 'categories' | 'payment-methods' | 'preferences'

const TABS = [
  { value: 'store' as const, label: 'Store configuration' },
  { value: 'categories' as const, label: 'Categories' },
  { value: 'payment-methods' as const, label: 'Payment methods' },
  { value: 'preferences' as const, label: 'Preferences' },
]

export function SettingsPage() {
  const [tab, setTab] = useUrlState<SettingsTab>('tab', 'store')

  return (
    <div>
      <PageHeader title="Settings" description="Configure your store, categories and preferences." />
      <Card padding="none">
        <Tabs items={TABS} value={tab} onChange={(v) => setTab(v as SettingsTab)} className="px-4" />
        {tab === 'store' && <StoreConfigTab />}
        {tab === 'categories' && <CategoriesTab />}
        {tab === 'payment-methods' && <PaymentMethodsTab />}
        {tab === 'preferences' && <PreferencesTab />}
      </Card>
    </div>
  )
}
