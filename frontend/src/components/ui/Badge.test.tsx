import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Badge } from './Badge'

describe('Badge', () => {
  it('pairs status text with a visible icon so status is never color-only', () => {
    const { container } = render(<Badge variant="error">Exceeded</Badge>)

    expect(screen.getByText('Exceeded')).toBeInTheDocument()
    expect(container.querySelector('svg')).toBeInTheDocument()
  })

  it('allows suppressing the icon explicitly', () => {
    const { container } = render(
      <Badge variant="success" icon={false}>
        Active
      </Badge>,
    )

    expect(container.querySelector('svg')).not.toBeInTheDocument()
  })
})
