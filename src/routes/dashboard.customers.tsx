import { createFileRoute } from '@tanstack/react-router'
import CustomersPage from '../app/dashboard/customers/page'

export const Route = createFileRoute('/dashboard/customers')({
  component: CustomersPage,
})
