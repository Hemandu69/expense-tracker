import { Compass } from 'lucide-react'
import { Link } from 'react-router-dom'
import { EmptyState } from '@/components/ui/EmptyState'

export function NotFoundPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-bg px-4">
      <EmptyState
        icon={<Compass className="size-6" />}
        title="Page not found"
        description="The page you're looking for doesn't exist or may have moved."
        action={
          <Link
            to="/dashboard"
            className="inline-flex h-10 items-center justify-center rounded-sm bg-primary-600 px-4 text-sm font-medium text-white hover:bg-primary-700"
          >
            Back to dashboard
          </Link>
        }
      />
    </div>
  )
}
