import { createAuthClient } from "better-auth/react"

export const authClient = createAuthClient({
  baseURL: import.meta.env.VITE_AUTH_BASE_URL || "http://localhost:3000",
  fetchOptions: {
    onError: (ctx) => {
      console.error("Auth error:", ctx.error)
    }
  }
})

export type { Session, User } from "better-auth/types"