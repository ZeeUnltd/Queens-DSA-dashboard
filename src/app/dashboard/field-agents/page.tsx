import DashboardShell from '../../../components/layout/DashboardShell'
import FieldAgentsView from './components/FieldAgentsView'

function FieldAgentsPage() {
  return (
    <DashboardShell activeView="field-agents">
      <FieldAgentsView />
    </DashboardShell>
  )
}

export default FieldAgentsPage
