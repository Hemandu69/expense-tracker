import { Component, type ErrorInfo, type ReactNode } from 'react'
import { AlertTriangle } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'

interface Props {
  children: ReactNode
  resetKey: string
}

interface State {
  error: Error | null
}

/** Route-level error boundary: reset via `resetKey` (the pathname) so each route gets a fresh boundary. */
export class PageErrorBoundary extends Component<Props, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Route render error', error, info)
  }

  componentDidUpdate(prevProps: Props) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.error) {
      this.setState({ error: null })
    }
  }

  render() {
    if (this.state.error) {
      return (
        <div className="flex min-h-[60vh] items-center justify-center">
          <EmptyState
            icon={<AlertTriangle className="size-6" />}
            title="This page hit a snag"
            description={this.state.error.message || 'Something went wrong loading this page.'}
            action={
              <Button variant="secondary" onClick={() => this.setState({ error: null })}>
                Try again
              </Button>
            }
          />
        </div>
      )
    }
    return this.props.children
  }
}
