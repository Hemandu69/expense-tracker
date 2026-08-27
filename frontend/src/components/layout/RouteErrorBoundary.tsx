import { AlertTriangle } from 'lucide-react'
import { isRouteErrorResponse, useRouteError } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'

export function RouteErrorBoundary() {
  const error = useRouteError()
  const message = isRouteErrorResponse(error) ? `${error.status} ${error.statusText}` : 'Something went wrong loading this page.'

  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <EmptyState
        icon={<AlertTriangle className="size-6" />}
        title="This page hit a snag"
        description={message}
        action={
          <Button variant="secondary" onClick={() => window.location.reload()}>
            Reload page
          </Button>
        }
      />
    </div>
  )
}
