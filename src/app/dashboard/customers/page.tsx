import DashboardShell from '../../../components/layout/DashboardShell'
import CustomersView from './components/CustomersView'

function CustomersPage() {
  return (
    <DashboardShell activeView="customers">
      <CustomersView />
    </DashboardShell>
  )
}

export default CustomersPage
