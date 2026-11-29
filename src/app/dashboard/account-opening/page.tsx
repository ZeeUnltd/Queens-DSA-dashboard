import DashboardShell from '../../../components/layout/DashboardShell'
import AccountOpeningView from './components/AccountOpeningView'

function AccountOpeningPage() {
  return (
    <DashboardShell activeView="account-opening">
      <AccountOpeningView />
    </DashboardShell>
  )
}

export default AccountOpeningPage
