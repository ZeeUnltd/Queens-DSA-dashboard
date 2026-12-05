import { Eye } from 'lucide-react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import backdropScenery from '../../../../assets/backdrop-scenery.png'
import { Icons } from '../../../../constants/icons'
import { directSalesAgentsFixture } from '../../../../fixtures/dashboard'
import { formatCurrency } from '../../components/dashboard-formatters'

function RmDashboardView() {
  const cards = [
    { title: 'Accounts Opened', value: directSalesAgentsFixture.reduce((total, agent) => total + agent.accountsOpened, 0), icon: Icons.profile2User, isCurrency: false },
    { title: 'Inflow Transactions', value: directSalesAgentsFixture.reduce((total, agent) => total + agent.inflow, 0), icon: Icons.totalInflowIcon, isCurrency: false },
    { title: 'Outflow Transactions', value: directSalesAgentsFixture.reduce((total, agent) => total + agent.outflow, 0), icon: Icons.totalOutflowIcon, isCurrency: false },
    { title: 'Total Balance', value: directSalesAgentsFixture.reduce((total, agent) => total + agent.balance, 0), icon: Eye, isCurrency: true },
  ]

  return (
    <section className="space-y-8">
      <header>
        <h1 className="text-2xl font-bold text-qm-ink sm:text-3xl">Welcome! <span aria-hidden="true">👋</span></h1>
        <p className="mt-1 text-sm text-qm-muted">Manage all DSA activities right in one place</p>
        <p className="mt-1 text-[10px] text-qm-muted" role="status">Sample preview data. Live data is disconnected.</p>
      </header>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ title, value, icon: Icon, isCurrency }) => (
          <article
            className="min-h-37 rounded-2xl border border-qm-brand bg-qm-brand p-5 text-white"
            key={title}
            style={{
              backgroundImage: `linear-gradient(rgba(182, 0, 0, 0.88), rgba(182, 0, 0, 0.88)), url(${backdropScenery})`,
              backgroundSize: '100px',
            }}
          >
            <div className="flex items-center gap-2 text-xs text-white"><Icon className="h-5 w-5" aria-hidden="true" /><span>{title}</span></div>
            <strong className="mt-4 block text-2xl font-bold">{isCurrency ? formatCurrency(value) : value.toLocaleString('en-NG')}</strong>
          </article>
        ))}
      </div>
      <section>
        <h2 className="mb-4 text-lg font-bold text-qm-ink">Direct Sales Agents</h2>
        <div className="overflow-x-auto rounded-xl border border-[#eeeeee]">
          <Table className="min-w-[760px] text-xs">
            <TableHeader><TableRow className="border-[#f1f1f1] hover:bg-transparent">
              <TableHead className="px-4 py-3 text-[10px] text-qm-muted">DSA Full Name</TableHead>
              <TableHead className="text-[10px] text-qm-muted">Account Opened</TableHead>
              <TableHead className="text-[10px] text-qm-muted">Inflow</TableHead>
              <TableHead className="text-[10px] text-qm-muted">Outflow</TableHead>
              <TableHead className="text-[10px] text-qm-muted">Active Mandates</TableHead>
              <TableHead className="text-[10px] text-qm-muted">Balance</TableHead>
            </TableRow></TableHeader>
            <TableBody>{directSalesAgentsFixture.map((agent) => (
              <TableRow className="border-[#f1f1f1] hover:bg-[#fcfcfc]" key={agent.id}>
                <TableCell className="px-4 py-3"><span className="flex items-center gap-3"><span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#fff6f6] text-[10px] font-bold text-qm-brand">{agent.initials}</span><strong>{agent.name}</strong></span></TableCell>
                <TableCell>{agent.accountsOpened.toLocaleString('en-NG')}</TableCell>
                <TableCell>{agent.inflow.toLocaleString('en-NG')}</TableCell>
                <TableCell>{agent.outflow.toLocaleString('en-NG')}</TableCell>
                <TableCell>{agent.activeMandates.toLocaleString('en-NG')}</TableCell>
                <TableCell>{formatCurrency(agent.balance)}</TableCell>
              </TableRow>
            ))}</TableBody>
          </Table>
        </div>
      </section>
    </section>
  )
}

export default RmDashboardView
