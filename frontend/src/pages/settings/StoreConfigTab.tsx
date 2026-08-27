import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Button } from '@/components/ui/Button'
import { FormField } from '@/components/ui/FormField'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Textarea } from '@/components/ui/Textarea'
import { useSettingsStore } from '@/store/settingsStore'
import { useUiStore } from '@/store/uiStore'
import { CURRENCY_OPTIONS } from '@/utils/constants'
import { type StoreConfigFormValues, storeConfigFormSchema } from '@/utils/validation/auth'

export function StoreConfigTab() {
  const settings = useSettingsStore()
  const pushToast = useUiStore((s) => s.pushToast)

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<StoreConfigFormValues>({
    resolver: zodResolver(storeConfigFormSchema),
    defaultValues: { storeName: settings.storeName, address: settings.storeAddress, currency: settings.currency, dateFormat: settings.dateFormat },
  })

  function onSubmit(values: StoreConfigFormValues) {
    settings.update({
      storeName: values.storeName,
      storeAddress: values.address ?? '',
      currency: values.currency,
      locale: values.currency === 'INR' ? 'en-IN' : 'en-US',
      dateFormat: values.dateFormat,
    })
    pushToast({ variant: 'success', title: 'Store settings saved' })
  }

  return (
    <form className="flex max-w-lg flex-col gap-4 p-4" onSubmit={handleSubmit(onSubmit)} noValidate>
      <FormField label="Store name" error={errors.storeName?.message} required>
        {(f) => <Input {...f} {...register('storeName')} />}
      </FormField>
      <FormField label="Store address" error={errors.address?.message} optionalLabel>
        {(f) => <Textarea {...f} rows={2} {...register('address')} />}
      </FormField>
      <FormField label="Currency" error={errors.currency?.message} required>
        {(f) => <Select {...f} options={CURRENCY_OPTIONS} {...register('currency')} />}
      </FormField>
      <FormField label="Date format" error={errors.dateFormat?.message} required>
        {(f) => (
          <Select
            {...f}
            options={[
              { value: 'dd MMM yyyy', label: '27 Aug 2026' },
              { value: 'MM/dd/yyyy', label: '08/27/2026' },
              { value: 'yyyy-MM-dd', label: '2026-08-27' },
            ]}
            {...register('dateFormat')}
          />
        )}
      </FormField>
      <Button type="submit" className="w-fit" disabled={!isDirty}>
        Save changes
      </Button>
    </form>
  )
}
