import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'

export type AuthState = {
  /** Cognito JWT id token (when implemented). */
  idToken?: string
  accessToken?: string
  refreshToken?: string
  /** Dev/demo user id (x-user-id). */
  demoUserId: string
  /** Username used for Cognito (optional) */
  username?: string
}

type AuthContextValue = {
  auth: AuthState
  setDemoUserId: (userId: string) => void
  /** Dev: set token directly (kept for back-compat) */
  setIdToken: (token?: string) => void
  /** Cognito */
  signIn: (username: string, password: string) => Promise<void>
  signOut: () => void
  /** Convenience header builder for API calls */
  headers: () => Record<string, string>
}

const DEFAULT_DEMO_USER_ID = 'demo-user'
const STORAGE_KEY = 'mirrorlingo.demoUserId'
const TOKEN_KEY = 'mirrorlingo.cognitoTokens'

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [demoUserId, setDemoUserIdState] = useState(DEFAULT_DEMO_USER_ID)
  const [idToken, setIdTokenState] = useState<string | undefined>(undefined)
  const [accessToken, setAccessTokenState] = useState<string | undefined>(undefined)
  const [refreshToken, setRefreshTokenState] = useState<string | undefined>(undefined)
  const [username, setUsernameState] = useState<string | undefined>(undefined)

  useEffect(() => {
    // Load persisted demo user id + cognito tokens
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY)
      if (saved) setDemoUserIdState(saved)

      const tokenJson = window.localStorage.getItem(TOKEN_KEY)
      if (tokenJson) {
        const parsed = JSON.parse(tokenJson)
        if (parsed?.idToken) setIdTokenState(parsed.idToken)
        if (parsed?.accessToken) setAccessTokenState(parsed.accessToken)
        if (parsed?.refreshToken) setRefreshTokenState(parsed.refreshToken)
        if (parsed?.username) setUsernameState(parsed.username)
      }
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

  const persistTokens = (t: { idToken?: string; accessToken?: string; refreshToken?: string; username?: string }) => {
    try {
      window.localStorage.setItem(TOKEN_KEY, JSON.stringify(t))
    } catch {
      // ignore
    }
  }

  const clearTokens = () => {
    setIdTokenState(undefined)
    setAccessTokenState(undefined)
    setRefreshTokenState(undefined)
    setUsernameState(undefined)
    try {
      window.localStorage.removeItem(TOKEN_KEY)
    } catch {
      // ignore
    }
  }

  const signIn = async (u: string, p: string) => {
    const mod = await import('../services/cognitoAuth')
    const tokens = await mod.signIn(u, p)
    setIdTokenState(tokens.idToken)
    setAccessTokenState(tokens.accessToken)
    setRefreshTokenState(tokens.refreshToken)
    setUsernameState(u)
    persistTokens({ ...tokens, username: u })
  }

  const signOut = () => {
    try {
      // best-effort; if env not set, still clear local
      import('../services/cognitoAuth').then((m) => m.signOut()).catch(() => {})
    } finally {
      clearTokens()
    }
  }

  const value = useMemo<AuthContextValue>(() => {
    return {
      auth: { demoUserId, idToken, accessToken, refreshToken, username },
      setDemoUserId,
      setIdToken,
      signIn,
      signOut,
      headers: () => {
        // Prefer Cognito auth when available.
        // Always include x-user-id for dev + for services that still rely on it.
        const h: Record<string, string> = {
          'x-user-id': demoUserId,
        }
        if (idToken) h['Authorization'] = `Bearer ${idToken}`
        return h
      },
    }
  }, [demoUserId, idToken, accessToken, refreshToken, username])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
