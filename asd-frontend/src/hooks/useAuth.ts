import { authClient } from "../lib/auth-client"

import type { User, Session } from "../lib/auth-client"

interface AuthSession {
  user: User
  session: Session
}

export interface AuthState {
  user: User | null
  session: AuthSession | null
  isAuthenticated: boolean
  isLoading: boolean
  error: Error | null
}

export function useAuth(): AuthState & {
  signOut: () => Promise<void>
  refetch: () => void
} {
  const { data: session, isPending, error, refetch } = authClient.useSession()

  const signOut = async () => {
    try {
      await authClient.signOut({
        fetchOptions: {
          onSuccess: () => {
            // Force a refetch to update the session state
            refetch()
          },
          onError: (context) => {
            console.error("Sign out error:", context.error)
            // Still refetch to clear local state even if server call fails
            refetch()
          }
        }
      })
    } catch (error) {
      console.error("Sign out failed:", error)
      // Force refetch to clear local state regardless of error
      refetch()
    }
  }

  return {
    user: session?.user || null,
    session: session as AuthSession | null,
    isAuthenticated: !!session?.user,
    isLoading: isPending,
    error: error || null,
    signOut,
    refetch
  }
}