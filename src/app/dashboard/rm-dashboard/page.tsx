import PublicDashboardView from '../components/PublicDashboardView'
import DashboardShell from '../../../components/layout/DashboardShell'

function RmDashboardPage() {
  return <DashboardShell activeView="summary"><PublicDashboardView /></DashboardShell>
}

export default RmDashboardPage