import DashboardShell from '../../../components/layout/DashboardShell'
import ProductStatsView from './components/ProductStatsView'

function ProductStatsPage() {
  return (
    <DashboardShell activeView="product-stats">
      <ProductStatsView />
    </DashboardShell>
  )
}

export default ProductStatsPage
