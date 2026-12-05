import { createFileRoute } from '@tanstack/react-router'
import AccountOpeningPage from '../app/dashboard/account-opening/page'

export const Route = createFileRoute('/dashboard/account-opening')({
  component: AccountOpeningPage,
})
