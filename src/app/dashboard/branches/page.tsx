import DashboardShell from '../../../components/layout/DashboardShell'
import BranchesView from './components/BranchesView'

function BranchesPage() {
  return (
    <DashboardShell activeView="branches">
      <BranchesView />
    </DashboardShell>
  )
}

export default BranchesPage
