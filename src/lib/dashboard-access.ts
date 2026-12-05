import { Users, GitBranch, BarChart3, Wallet } from 'lucide-react'
import { Icons } from '../constants/icons'
import type { DashboardView } from '../types/dashboard'

export const DASHBOARD_NAVIGATION: Array<{ id: DashboardView; label: string; href: string }> = [
  // { id: 'summary', label: 'Summary', href: '/dashboard' },
  { id: 'dsa-dashboard', label: 'Dashboard', href: '/dashboard/rm-dashboard' },
  { id: 'transactions', label: 'Transactions', href: '/dashboard/transactions' },
  { id: 'balance-movements', label: 'Balance Movements', href: '/dashboard/balance-movements' },
  { id: 'kpi-performance', label: 'KPI & Performance', href: '/dashboard/kpi-performance' },
  { id: 'customers', label: 'Customers', href: '/dashboard/customers' },
  { id: 'branches', label: 'Branches', href: '/dashboard/branches' },
  { id: 'product-stats', label: 'Product Stats', href: '/dashboard/product-stats' },
  { id: 'field-agents', label: 'Field Agents', href: '/dashboard/field-agents' },
]

export const DSA_NAVIGATION: Array<{ id: DashboardView; label: string; href: string }> = [
  { id: 'dsa-dashboard', label: 'Dashboard', href: '/dashboard' },
  // { id: 'all-dsas', label: 'All DSAs', href: '/dashboard/all-dsas' },

// NOTE: TEST- uncomment the block below to test the DSA dashboard view without access control
  // { id: 'summary', label: 'Summary', href: '/dashboard' },
  // { id: 'transactions', label: 'Transactions', href: '/dashboard/transactions' },
  // { id: 'balance-movements', label: 'Balance Movements', href: '/dashboard/balance-movements' },
  // { id: 'kpi-performance', label: 'KPI & Performance', href: '/dashboard/kpi-performance' },
]

export const PUBLIC_DASHBOARD_NAVIGATION: Array<{ id: DashboardView; label: string; href: string }> = [
  { id: 'dsa-dashboard', label: 'Dashboard', href: '/dashboard' },
  { id: 'customers', label: 'Customers', href: '/dashboard/customers' },
  { id: 'account-opening', label: 'Account Opening', href: '/dashboard/account-opening' },
  { id: 'balance-movements', label: 'Deposits & Withdrawals', href: '/dashboard/balance-movements' },
  { id: 'product-stats', label: 'Products', href: '/dashboard/product-stats' },
  { id: 'branches', label: 'Branches', href: '/dashboard/branches' },
]

export const navigationIcons = {
  transactions: Icons.profile2User,
  'balance-movements': Icons.bank,
  'kpi-performance': Icons.statusUp,
  'dsa-dashboard': Icons.category,
  'all-dsas': Icons.profile2User,
  summary: Icons.category,
  customers: Users,
  'account-opening': Icons.profile2User,
  branches: GitBranch,
  'product-stats': BarChart3,
  'field-agents': Wallet,
} as const

export function getDashboardNavigation(isRM: boolean) {
  return isRM ? DASHBOARD_NAVIGATION : DSA_NAVIGATION
}

export function getLandingDashboardView(isRM: boolean): DashboardView {
  return isRM ? 'summary' : 'dsa-dashboard'
}

export function canAccessDashboardView(view: DashboardView, isRM: boolean) {
  if (view === 'dsa-dashboard') return true
  if (view === 'all-dsas') return !isRM
  if (view === 'transactions' || view === 'balance-movements' || view === 'kpi-performance') return isRM
  if (view === 'customers' || view === 'branches' || view === 'product-stats' || view === 'field-agents') return isRM
  return true
}
