import { FormField } from '@/components/ui/FormField'
import { Select } from '@/components/ui/Select'
import { useSettingsStore } from '@/store/settingsStore'
import { useUiStore } from '@/store/uiStore'
import { DASHBOARD_PERIOD_OPTIONS } from '@/utils/constants'

export function PreferencesTab() {
  const defaultDashboardPeriod = useSettingsStore((s) => s.defaultDashboardPeriod)
  const update = useSettingsStore((s) => s.update)
  const pushToast = useUiStore((s) => s.pushToast)

  return (
    <div className="max-w-lg p-4">
      <FormField label="Default dashboard period" hint="The period shown when you open the dashboard">
        {(f) => (
          <Select
            {...f}
            options={DASHBOARD_PERIOD_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
            value={defaultDashboardPeriod}
            onChange={(e) => {
              update({ defaultDashboardPeriod: e.target.value })
              pushToast({ variant: 'success', title: 'Preference saved' })
            }}
          />
        )}
      </FormField>
    </div>
  )
}
