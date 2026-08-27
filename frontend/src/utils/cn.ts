import { type ClassValue, clsx } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

// Our design system adds custom fontSize keys (display/h1/h2/h3/h4/caption — see
// tailwind.config.ts) that tailwind-merge's default classGroups don't recognize as
// font-size utilities. Without this, plain twMerge silently drops `text-h1`/`text-display`
// whenever it's combined with a text-color class like `text-success-700` in the same
// cn(...) call, because it can't tell the two apart and treats the later one as replacing
// the "unknown" earlier one — e.g. `cn('text-h1 text-text-primary', 'text-success-700')`
// would render at the browser default 14px instead of the intended large, bold size.
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      'font-size': ['text-display', 'text-h1', 'text-h2', 'text-h3', 'text-h4', 'text-caption'],
    },
  },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
