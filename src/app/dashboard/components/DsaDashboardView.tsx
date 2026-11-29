import { Link } from '@tanstack/react-router'
import { useState } from 'react'
import { ArrowRight, Eye, EyeOff } from 'lucide-react'
import { Icons } from '../../../constants/icons'
import { directSalesAgentsFixture, dsaSummaryMetricsFixture } from '../../../fixtures/dashboard'
import { formatCurrency } from './dashboard-formatters'
import backdropScenery from '../../../assets/backdrop-scenery.png'

function DsaDashboardView() {
  const [isBalanceVisible, setIsBalanceVisible] = useState(true)
  const cards = [
    { title: 'Total Accounts Opened', value: dsaSummaryMetricsFixture.accountsOpened, icon: Icons.profile2User },
    { title: 'Total Inflows', value: dsaSummaryMetricsFixture.inflow, icon: Icons.totalInflowIcon },
    { title: 'Total Outflows', value: dsaSummaryMetricsFixture.outflow, icon: Icons.totalOutflowIcon },
    { title: 'Total Balance', value: dsaSummaryMetricsFixture.balance, icon: Eye },
  ]

  return (
    <section className="space-y-8">
      <header>
        <h1 className="text-2xl font-bold text-qm-ink sm:text-3xl">Welcome! <span aria-hidden="true">👋</span></h1>
        <p className="mt-1 text-sm text-qm-muted">Manage all DSA activities right in one place</p>
        <p className="mt-1 text-[10px] text-qm-muted" role="status">Sample preview data. Live data is disconnected.</p>
      </header>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ title, value, icon: Icon }) => (
          <article
            className="min-h-37 rounded-2xl border border-qm-brand bg-qm-brand p-5 text-white"
            key={title}
            style={{
              backgroundImage: `linear-gradient(rgba(182, 0, 0, 0.88), rgba(182, 0, 0, 0.88)), url(${backdropScenery})`,
              backgroundSize: '100px',
            }}
          >
            <div className="flex items-center gap-2 text-xs text-white">
              {title === 'Total Balance' ? (
                <button
                  className="rounded-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                  type="button"
                  aria-label={isBalanceVisible ? 'Hide total balance' : 'Show total balance'}
                  aria-pressed={isBalanceVisible}
                  onClick={() => setIsBalanceVisible((visible) => !visible)}
                >
                  {isBalanceVisible ? <Eye className="h-5 w-5" aria-hidden="true" /> : <EyeOff className="h-5 w-5" aria-hidden="true" />}
                </button>
              ) : <Icon className="h-5 w-5" aria-hidden="true" />}
              <span>{title}</span>
            </div>
            <strong className="mt-4 block text-2xl font-bold">
              {title === 'Total Balance' && !isBalanceVisible ? '••••••••••••' : title === 'Total Balance' ? formatCurrency(value) : value.toLocaleString('en-NG')}
            </strong>
          </article>
        ))}
      </div>
      <section>
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 className="text-lg font-bold text-qm-ink">Direct Sales Agents</h2>
          <Link className="text-xs font-semibold text-qm-brand hover:underline" to="/dashboard/all-dsas">View all <ArrowRight className="inline h-3 w-3" /></Link>
        </div>
        <div className="overflow-x-auto rounded-xl border border-[#eeeeee]">
          <table className="w-full min-w-[700px] text-left text-xs">
            <thead className="text-[10px] text-qm-muted">
              <tr className="border-b border-[#f1f1f1]">
                <th className="px-4 py-3 font-medium">DSA Full Name</th>
                <th className="py-3 font-medium">Account Opened</th>
                <th className="py-3 font-medium">Inflow</th>
                <th className="py-3 font-medium">Outflow</th>
                <th className="py-3 font-medium">Balance</th>
                <th className="py-3 font-medium">Active Mandates</th>
              </tr>
            </thead>
            <tbody>
              {directSalesAgentsFixture.slice(0, 5).map((agent) => (
                <tr className="border-b border-[#f1f1f1] last:border-0" key={agent.id}>
                  <td className="px-4 py-3"><span className="flex items-center gap-3"><span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#fff6f6] text-[10px] font-bold text-qm-brand">{agent.initials}</span><strong>{agent.name}</strong></span></td>
                  <td>{agent.accountsOpened}</td><td>{agent.inflow}</td><td>{agent.outflow}</td><td>{formatCurrency(agent.balance)}</td><td>{agent.activeMandates}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </section>
  )
}

export default DsaDashboardView
