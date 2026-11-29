import { createFileRoute } from '@tanstack/react-router'
import FieldAgentsPage from '../app/dashboard/field-agents/page'

export const Route = createFileRoute('/dashboard/field-agents')({
  component: FieldAgentsPage,
})
