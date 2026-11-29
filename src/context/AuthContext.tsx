import { createContext, useContext, useEffect, useMemo, useState, type PropsWithChildren } from 'react'
import {
  clearAuthSession,
  getAuthEventName,
  getStoredSession,
  type StoredAuthSession,
} from '../lib/auth-session'
import type { AuthData, LoginRequest } from '../types/auth'

type AuthContextValue = {
  session: StoredAuthSession | null
  isLoading: boolean
  login: (request: LoginRequest) => Promise<AuthData>
  logout: () => void
  refresh: () => Promise<string>
}

const AuthContext = createContext<AuthContextValue | null>(null)

function AuthProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<StoredAuthSession | null>(() => getStoredSession())
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const sync = () => setSession(getStoredSession())
    window.addEventListener(getAuthEventName(), sync)
    sync()
    setIsLoading(false)
    return () => window.removeEventListener(getAuthEventName(), sync)
  }, [])

  const value = useMemo<AuthContextValue>(() => ({
    session,
    isLoading,
    login: async () => { throw new Error('Sign-in is unavailable while API endpoints are disconnected.') },
    logout: clearAuthSession,
    refresh: async () => { throw new Error('Session refresh is unavailable while API endpoints are disconnected.') },
  }), [isLoading, session])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}

export default AuthProvider