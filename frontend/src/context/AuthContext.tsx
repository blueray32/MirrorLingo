import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'

export type AuthState = {
  /** Cognito JWT id token (when implemented). */
  idToken?: string
  /** Dev/demo user id (x-user-id). */
  demoUserId: string
}

type AuthContextValue = {
  auth: AuthState
  setDemoUserId: (userId: string) => void
  setIdToken: (token?: string) => void
  /** Convenience header builder for API calls */
  headers: () => Record<string, string>
}

const DEFAULT_DEMO_USER_ID = 'demo-user'
const STORAGE_KEY = 'mirrorlingo.demoUserId'

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [demoUserId, setDemoUserIdState] = useState(DEFAULT_DEMO_USER_ID)
  const [idToken, setIdTokenState] = useState<string | undefined>(undefined)

  useEffect(() => {
    // Load persisted demo user id
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY)
      if (saved) setDemoUserIdState(saved)
    } catch {
      // ignore
    }
  }, [])

  const setDemoUserId = (userId: string) => {
    const safe = (userId || '').trim() || DEFAULT_DEMO_USER_ID
    setDemoUserIdState(safe)
    try {
      window.localStorage.setItem(STORAGE_KEY, safe)
    } catch {
      // ignore
    }
  }

  const setIdToken = (token?: string) => {
    setIdTokenState(token)
  }

  const value = useMemo<AuthContextValue>(() => {
    return {
      auth: { demoUserId, idToken },
      setDemoUserId,
      setIdToken,
      headers: () => {
        // Best possible path: once Cognito is wired, we send Authorization.
        // Today: we always send x-user-id to keep per-user separation working in dev.
        const h: Record<string, string> = {
          'x-user-id': demoUserId,
        }
        if (idToken) h['Authorization'] = `Bearer ${idToken}`
        return h
      },
    }
  }, [demoUserId, idToken])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
