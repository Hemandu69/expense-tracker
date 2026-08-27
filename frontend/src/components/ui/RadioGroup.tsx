import { cn } from '@/utils/cn'

export interface RadioOption {
  value: string
  label: string
  description?: string
}

export interface RadioGroupProps {
  name: string
  options: RadioOption[]
  value: string
  onChange: (value: string) => void
  orientation?: 'horizontal' | 'vertical'
  disabled?: boolean
}

export function RadioGroup({ name, options, value, onChange, orientation = 'vertical', disabled }: RadioGroupProps) {
  return (
    <div role="radiogroup" className={cn('flex gap-3', orientation === 'vertical' ? 'flex-col' : 'flex-row flex-wrap')}>
      {options.map((opt) => {
        const id = `${name}-${opt.value}`
        return (
          <label
            key={opt.value}
            htmlFor={id}
            className={cn(
              'flex cursor-pointer items-start gap-2 text-sm text-text-primary',
              disabled && 'cursor-not-allowed opacity-50',
            )}
          >
            <span className="relative mt-0.5 flex size-4.5 shrink-0 items-center justify-center rounded-full border border-border-strong bg-surface has-[:checked]:border-primary-600 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--color-focus-ring)]">
              <input
                type="radio"
                id={id}
                name={name}
                value={opt.value}
                checked={value === opt.value}
                onChange={() => onChange(opt.value)}
                disabled={disabled}
                className="peer absolute inset-0 cursor-pointer opacity-0"
              />
              <span className="size-2 scale-0 rounded-full bg-primary-600 transition-transform peer-checked:scale-100" />
            </span>
            <span>
              <span className="block">{opt.label}</span>
              {opt.description && <span className="block text-xs text-text-tertiary">{opt.description}</span>}
            </span>
          </label>
        )
      })}
    </div>
  )
}
