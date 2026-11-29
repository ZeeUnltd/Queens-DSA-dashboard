import { useAuth } from '../../context/AuthContext'
import DsaDashboardView from './components/DsaDashboardView'
import DashboardShell from '../../components/layout/DashboardShell'
import { getLandingDashboardView } from '../../lib/dashboard-access' 
import RmDashboardView from './rm-dashboard/components/RmDashboardView'
import PublicDashboardView from './components/PublicDashboardView'

function DashboardPage() {
  const { session } = useAuth()
  const isRM = Boolean(session?.userDetails.isRM)
  if (!session) {
    return <DashboardShell activeView="dsa-dashboard"><PublicDashboardView /></DashboardShell>
  }

  return <DashboardShell activeView={getLandingDashboardView(isRM)}>{isRM ? <RmDashboardView /> : <DsaDashboardView />}</DashboardShell>
}

export default DashboardPage
