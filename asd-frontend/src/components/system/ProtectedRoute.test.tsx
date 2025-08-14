import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { ProtectedRoute } from './ProtectedRoute'

// Mock the useAuth hook
const mockUseAuth = vi.hoisted(() => vi.fn())
vi.mock('../../hooks/useAuth', () => ({
  useAuth: mockUseAuth
}))

const TestComponent = () => <div>Protected Content</div>

const renderProtectedRoute = (
  initialEntries = ['/app'],
  requiredAuth = true
) => {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <ProtectedRoute requiredAuth={requiredAuth}>
        <TestComponent />
      </ProtectedRoute>
    </MemoryRouter>
  )
}

describe('ProtectedRoute', () => {
  it('shows loading spinner when authentication is being checked', () => {
    mockUseAuth.mockReturnValue({
      isAuthenticated: false,
      isLoading: true
    })

    renderProtectedRoute()
    
    expect(screen.getByText('验证用户身份...')).toBeInTheDocument()
    expect(screen.getByRole('progressbar')).toBeInTheDocument()
  })

  it('renders children when user is authenticated and auth is required', () => {
    mockUseAuth.mockReturnValue({
      isAuthenticated: true,
      isLoading: false
    })

    renderProtectedRoute()
    
    expect(screen.getByText('Protected Content')).toBeInTheDocument()
  })

  it('redirects to auth when user is not authenticated and auth is required', () => {
    mockUseAuth.mockReturnValue({
      isAuthenticated: false,
      isLoading: false
    })

    renderProtectedRoute()
    
    // The component should redirect, so protected content should not be visible
    expect(screen.queryByText('Protected Content')).not.toBeInTheDocument()
  })

  it('redirects authenticated users away from public routes when requiredAuth is false', () => {
    mockUseAuth.mockReturnValue({
      isAuthenticated: true,
      isLoading: false
    })

    renderProtectedRoute(['/auth'], false)
    
    // Should redirect authenticated users away from auth pages
    expect(screen.queryByText('Protected Content')).not.toBeInTheDocument()
  })

  it('allows unauthenticated users to access public routes when requiredAuth is false', () => {
    mockUseAuth.mockReturnValue({
      isAuthenticated: false,
      isLoading: false
    })

    renderProtectedRoute(['/auth'], false)
    
    expect(screen.getByText('Protected Content')).toBeInTheDocument()
  })
})