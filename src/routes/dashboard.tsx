import { createFileRoute, Navigate, Outlet, redirect } from '@tanstack/react-router'
import { useAuth } from '../context/AuthContext'
import { getStoredSession } from '../lib/auth-session'

export const Route = createFileRoute('/dashboard')({
  beforeLoad: () => {
    if (!getStoredSession()?.token.accessToken) throw redirect({ to: '/login' })
  },
  component: DashboardRoute,
})

function DashboardRoute() {
  const { session, isLoading } = useAuth()
  if (isLoading) return null
  if (!session?.token.accessToken) return <Navigate to="/login" replace />
  return <Outlet />
}
