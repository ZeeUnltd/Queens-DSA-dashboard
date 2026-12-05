import { createContext, useContext, useEffect, useMemo, useState, type PropsWithChildren } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import {
  clearAuthSession,
  getAuthEventName,
  getStoredSession,
  saveAuthSession,
  type StoredAuthSession,
} from '../lib/auth-session'
import { login as authenticate, refreshAccessToken } from '../lib/api-client'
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
  const queryClient = useQueryClient()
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
    login: async (request: LoginRequest) => {
      const authData = await authenticate(request)
      saveAuthSession(authData)
      await queryClient.invalidateQueries()
      return authData
    },
    logout: () => {
      clearAuthSession()
      queryClient.clear()
    },
    refresh: refreshAccessToken,
  }), [isLoading, queryClient, session])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}

export default AuthProvider