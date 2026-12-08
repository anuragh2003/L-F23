import { beforeEach, describe, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import App from './App'

describe('TraceBack app', () => {
  beforeEach(() => {
    cleanup()
    localStorage.clear()
    window.history.pushState({}, '', '/')
  })

  it('renders the TraceBack home heading', () => {
    render(<App />)
    expect(screen.getByRole('heading', { name: /Lost it\?/i })).toBeInTheDocument()
  })

  it('keeps a created account signed in when Account is selected again', async () => {
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Account' }))
    fireEvent.click(screen.getByRole('button', { name: 'Create an account' }))
    fireEvent.change(screen.getByLabelText('Full name'), { target: { value: 'Riya Patel' } })
    fireEvent.change(screen.getByLabelText('School email'), { target: { value: 'riya@campus.edu' } })
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'long-demo-password' } })
    const submit = screen.getAllByRole('button', { name: 'Create account' }).pop()
    if (!submit) throw new Error('Create account submit button was not rendered.')
    fireEvent.click(submit)

    await screen.findByRole('heading', { name: 'Your account' }, { timeout: 2000 })
    expect(screen.getByText('riya@campus.edu')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Account' }))
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Your account' })).toBeInTheDocument())
    expect(localStorage.getItem('traceback-user')).not.toContain('long-demo-password')
    localStorage.setItem('traceback-api-token', 'test-token')
    fireEvent.click(screen.getByRole('button', { name: 'Log out' }))
    expect(localStorage.getItem('traceback-api-token')).toBeNull()
  })
})
