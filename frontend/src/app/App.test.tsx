import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { App } from './App'

describe('App', () => {
  beforeEach(() => {
    window.localStorage.clear()
    window.history.pushState({}, '', '/')
  })

  it('redirects an unauthenticated visitor to sign in', async () => {
    render(<App />)

    expect(await screen.findByRole('heading', { name: /ledgerly/i }, { timeout: 4000 })).toBeInTheDocument()
    expect(await screen.findByRole('button', { name: /sign in/i }, { timeout: 4000 })).toBeInTheDocument()
  })
})