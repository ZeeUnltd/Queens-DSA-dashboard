import { createFileRoute } from '@tanstack/react-router'
import BranchesPage from '../app/dashboard/branches/page'

export const Route = createFileRoute('/dashboard/branches')({
  component: BranchesPage,
})
