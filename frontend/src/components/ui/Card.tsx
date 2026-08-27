import type { HTMLAttributes } from 'react'
import { cn } from '@/utils/cn'

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  padding?: 'sm' | 'md' | 'lg' | 'none'
  bordered?: boolean
}

const PADDING_CLASSES = { none: '', sm: 'p-3', md: 'p-4 sm:p-5', lg: 'p-6 sm:p-8' }

export function Card({ className, padding = 'md', bordered = true, ...props }: CardProps) {
  return (
    <div
      className={cn(
        'rounded-md bg-surface shadow-sm',
        bordered && 'border border-border',
        PADDING_CLASSES[padding],
        className,
      )}
      {...props}
    />
  )
}

export function CardHeader({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('mb-4 flex items-center justify-between gap-3', className)} {...props} />
}

export function CardTitle({ className, ...props }: HTMLAttributes<HTMLHeadingElement>) {
  return <h3 className={cn('text-h3 text-text-primary', className)} {...props} />
}
