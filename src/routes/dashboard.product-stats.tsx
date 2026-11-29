import { createFileRoute } from '@tanstack/react-router'
import ProductStatsPage from '../app/dashboard/product-stats/page'

export const Route = createFileRoute('/dashboard/product-stats')({
  component: ProductStatsPage,
})
