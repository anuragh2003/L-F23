import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import App from './App'

describe('TraceBack app', () => {
  it('renders the TraceBack home heading', () => {
    window.history.pushState({}, '', '/')
    render(<App />)
    expect(screen.getByRole('heading', { name: /Lost it\?/i })).toBeInTheDocument()
  })
})
