import DashboardShell from '../../components/layout/DashboardShell'
import PublicDashboardView from './components/PublicDashboardView'

function DashboardPage() {
  return <DashboardShell activeView="summary"><PublicDashboardView /></DashboardShell>
}

export default DashboardPage
