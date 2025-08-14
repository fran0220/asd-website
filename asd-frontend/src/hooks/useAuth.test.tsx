import { describe, it, expect, vi } from 'vitest'
import { renderHook } from '@testing-library/react'
import { useAuth } from './useAuth'

// Mock the auth client
const mockAuthClient = {
  useSession: vi.fn(),
  signOut: vi.fn()
}

vi.mock('../lib/auth-client', () => ({
  authClient: mockAuthClient
}))

describe('useAuth', () => {
  it('returns null user and session when not authenticated', () => {
    mockAuthClient.useSession.mockReturnValue({
      data: null,
      isPending: false,
      error: null,
      refetch: vi.fn()
    })

    const { result } = renderHook(() => useAuth())

    expect(result.current.user).toBeNull()
    expect(result.current.session).toBeNull()
    expect(result.current.isAuthenticated).toBe(false)
    expect(result.current.isLoading).toBe(false)
    expect(result.current.error).toBeNull()
  })

  it('returns user data when authenticated', () => {
    const mockSessionData = {
      user: {
        id: '1',
        email: 'test@example.com',
        name: 'Test User',
        emailVerified: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      session: {
        id: 'session-1',
        userId: '1',
        expiresAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
        token: 'token-123'
      }
    }

    mockAuthClient.useSession.mockReturnValue({
      data: mockSessionData,
      isPending: false,
      error: null,
      refetch: vi.fn()
    })

    const { result } = renderHook(() => useAuth())

    expect(result.current.user).toEqual(mockSessionData.user)
    expect(result.current.session).toEqual(mockSessionData)
    expect(result.current.isAuthenticated).toBe(true)
    expect(result.current.isLoading).toBe(false)
  })

  it('returns loading state when session is being fetched', () => {
    mockAuthClient.useSession.mockReturnValue({
      data: null,
      isPending: true,
      error: null,
      refetch: vi.fn()
    })

    const { result } = renderHook(() => useAuth())

    expect(result.current.isLoading).toBe(true)
    expect(result.current.isAuthenticated).toBe(false)
  })

  it('returns error state when session fetch fails', () => {
    const mockError = new Error('Session fetch failed')
    
    mockAuthClient.useSession.mockReturnValue({
      data: null,
      isPending: false,
      error: mockError,
      refetch: vi.fn()
    })

    const { result } = renderHook(() => useAuth())

    expect(result.current.error).toEqual(mockError)
    expect(result.current.isAuthenticated).toBe(false)
  })

  it('handles signOut successfully', async () => {
    const mockRefetch = vi.fn()
    mockAuthClient.useSession.mockReturnValue({
      data: null,
      isPending: false,
      error: null,
      refetch: mockRefetch
    })
    
    mockAuthClient.signOut.mockResolvedValue({})

    const { result } = renderHook(() => useAuth())

    await result.current.signOut()

    expect(mockAuthClient.signOut).toHaveBeenCalledWith({
      fetchOptions: expect.objectContaining({
        onSuccess: expect.any(Function),
        onError: expect.any(Function)
      })
    })
  })

  it('handles signOut error gracefully', async () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const mockRefetch = vi.fn()
    
    mockAuthClient.useSession.mockReturnValue({
      data: null,
      isPending: false,
      error: null,
      refetch: mockRefetch
    })
    
    mockAuthClient.signOut.mockRejectedValue(new Error('Sign out failed'))

    const { result } = renderHook(() => useAuth())

    await result.current.signOut()

    expect(consoleSpy).toHaveBeenCalledWith('Sign out failed:', expect.any(Error))
    expect(mockRefetch).toHaveBeenCalled()
    
    consoleSpy.mockRestore()
  })
})