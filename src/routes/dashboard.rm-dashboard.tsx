import { createFileRoute } from '@tanstack/react-router'
import RmDashboardPage from '../app/dashboard/rm-dashboard/page'

export const Route = createFileRoute('/dashboard/rm-dashboard')({
  component: RmDashboardPage,
})