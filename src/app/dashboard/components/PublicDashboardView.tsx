import { Clock3, GitBranch, Users, UserRoundPlus, type LucideIcon } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import {
  getAccountsOpenedCount,
  getActiveBranchesCount,
  getCustomerTypeSplit,
  getPendingAuthorisationCount,
  getPendingCustomerRegistrations,
  getPendingDepositRequests,
  getPendingWithdrawalRequests,
} from '../../../lib/api-client'
import type { PendingApprovalRecord, PendingApprovalResult } from '../../../types/admin'
import backdropScenery from '../../../assets/backdrop-scenery.png'
import { formatCurrency } from './dashboard-formatters'

const formatCount = (value: number | undefined) => value === undefined ? '—' : value.toLocaleString('en-NG')

type MetricCardProps = {
  title: string
  value?: string
  detail?: string
  icon: LucideIcon
  isFeatured?: boolean
  isLoading?: boolean
  error?: Error | null
}

function MetricCard({ title, value, detail, icon: Icon, isFeatured = false, isLoading, error }: MetricCardProps) {
  return (
    <article
      className={`min-h-25 rounded-2xl border p-4 ${isFeatured ? 'border-qm-brand bg-qm-brand text-white' : 'border-[#eeeeee] bg-white text-qm-ink'}`}
      style={isFeatured ? {
        backgroundImage: `linear-gradient(color-mix(in srgb, var(--qm-brand) 90%, transparent), color-mix(in srgb, var(--qm-brand) 90%, transparent)), url(${backdropScenery})`,
        backgroundSize: '100px',
      } : undefined}
    >
      <div className={`flex items-center gap-2 text-xs ${isFeatured ? 'text-white' : 'text-qm-muted'}`}>
        <Icon className={`h-4 w-4 ${isFeatured ? 'text-white' : 'text-qm-brand'}`} aria-hidden="true" />
        <h2>{title}</h2>
      </div>
      {isLoading ? (
        <div className={`mt-3 h-7 w-20 animate-pulse rounded ${isFeatured ? 'bg-white/25' : 'bg-[#f3f3f3]'}`} aria-busy="true" aria-label={`Loading ${title}`} />
      ) : error ? (
        <p className="mt-2 text-[10px]" role="alert">{error.message}</p>
      ) : value !== undefined ? (
        <>
          <strong className="mt-3 block text-2xl font-bold">{value}</strong>
          {detail ? <p className={`mt-1 text-[10px] ${isFeatured ? 'text-white/90' : 'text-qm-muted'}`}>{detail}</p> : null}
        </>
      ) : (
        <p className="mt-3 text-xs">No data available</p>
      )}
    </article>
  )
}

type AuthorisationRow = {
  id: string
  reference: string
  type: string
  customer: string
  amount?: number
  initiator: string
  status: string
}

function getText(...values: (string | number | undefined)[]) {
  const value = values.find((item) => item !== undefined && String(item).trim() !== '')
  return value === undefined ? '—' : String(value)
}

function toAuthorisationRows(
  result: PendingApprovalResult | undefined,
  type: string,
): AuthorisationRow[] {
  if (!Array.isArray(result)) return []

  return result.map((record: PendingApprovalRecord, index) => {
    const customer = getText(
      record.customerName,
      record.fullName,
      [record.firstName, record.lastName].filter(Boolean).join(' '),
      record.customerId,
    )
    const reference = getText(
      record.reference,
      record.referenceNumber,
      record.transactionReference,
      record.depositRequestId,
      record.id,
      record.customerId,
    )

    return {
      id: `${type}-${reference}-${index}`,
      reference,
      type,
      customer,
      amount: record.amount,
      initiator: getText(record.initiatedBy, record.initiator),
      status: getText(record.status, record.level2ApprovalStatus, record.level1ApprovalStatus, 'Pending'),
    }
  })
}

function PublicDashboardView() {
  const customers = useQuery({ queryKey: ['dashboard', 'customer-type-split'], queryFn: getCustomerTypeSplit })
  const accounts = useQuery({ queryKey: ['dashboard', 'accounts-opened-count'], queryFn: getAccountsOpenedCount })
  const pendingCount = useQuery({ queryKey: ['dashboard', 'pending-authorisation-count'], queryFn: getPendingAuthorisationCount })
  const branches = useQuery({ queryKey: ['dashboard', 'active-branches-count'], queryFn: getActiveBranchesCount })
  const pendingCustomers = useQuery({ queryKey: ['customers', 'pending-registrations'], queryFn: getPendingCustomerRegistrations })
  const pendingWithdrawals = useQuery({ queryKey: ['field-agents', 'pending-withdrawals'], queryFn: getPendingWithdrawalRequests })
  const pendingDeposits = useQuery({ queryKey: ['field-agents', 'pending-deposits'], queryFn: getPendingDepositRequests })
  const authorisationRows = [
    ...toAuthorisationRows(pendingCustomers.data, 'Account Opening'),
    ...toAuthorisationRows(pendingWithdrawals.data, 'Withdrawal'),
    ...toAuthorisationRows(pendingDeposits.data, 'Deposit'),
  ]
  const authorisationQueries = [pendingCustomers, pendingWithdrawals, pendingDeposits]
  const authorisationErrors = authorisationQueries
    .filter((query) => query.error)
    .map((query) => query.error?.message)
    .filter((message): message is string => Boolean(message))
  const isAuthorisationLoading = authorisationQueries.some((query) => query.isPending)
  const countOnlyResults = [
    ['Account openings', pendingCustomers.data],
    ['Withdrawals', pendingWithdrawals.data],
    ['Deposits', pendingDeposits.data],
  ].filter(([, result]) => typeof result === 'number' && result > 0) as [string, number][]

  return (
    <section className="space-y-5">
      <header>
        <h1 className="text-xl font-bold text-qm-ink sm:text-2xl">Welcome! <span aria-hidden="true">👋</span></h1>
        <p className="mt-1 text-xs text-qm-muted">Manage all DSA activities right in one place</p>
        <p className="mt-1 text-[10px] text-qm-muted" role="status">Live dashboard data</p>
      </header>

      <div className="grid gap-2.5 sm:grid-cols-2 md:grid-cols-4">
        <MetricCard
          title="Total Customers"
          value={customers.data?.total === undefined ? undefined : formatCount(customers.data.total)}
          detail={customers.data?.personal === undefined || customers.data.business === undefined
            ? undefined
            : `${formatCount(customers.data.personal)} Personal · ${formatCount(customers.data.business)} Business`}
          icon={Users}
          isFeatured
          isLoading={customers.isPending}
          error={customers.error}
        />
        <MetricCard title="Accounts Opened" value={accounts.data?.accountsOpened === undefined ? undefined : formatCount(accounts.data.accountsOpened)} detail={accounts.data?.period} icon={UserRoundPlus} isLoading={accounts.isPending} error={accounts.error} />
        <MetricCard
          title="Pending Authorisation"
          value={pendingCount.data?.total === undefined ? undefined : formatCount(pendingCount.data.total)}
          detail={pendingCount.data ? `${formatCount(pendingCount.data.pendingCustomers)} customers · ${formatCount(pendingCount.data.pendingWithdrawals)} withdrawals` : undefined}
          icon={Clock3}
          isLoading={pendingCount.isPending}
          error={pendingCount.error}
        />
        <MetricCard title="Total Active Branches" value={branches.data?.activeBranches === undefined ? undefined : formatCount(branches.data.activeBranches)} icon={GitBranch} isLoading={branches.isPending} error={branches.error} />
      </div>

      <section>
        <h2 className="mb-3 text-sm font-bold text-qm-ink">Awaiting Authorisation</h2>
        <div className="overflow-x-auto rounded-xl border border-[#eeeeee]">
          <Table className="min-w-[700px] text-[10px]">
            <TableHeader>
              <TableRow className="border-[#f1f1f1] hover:bg-transparent">
                <TableHead className="px-5 py-2 text-[9px] text-qm-muted">Reference</TableHead>
                <TableHead className="py-2 text-[9px] text-qm-muted">Type</TableHead>
                <TableHead className="py-2 text-[9px] text-qm-muted">Customer</TableHead>
                <TableHead className="py-2 text-[9px] text-qm-muted">Amount</TableHead>
                <TableHead className="py-2 text-[9px] text-qm-muted">Initiator</TableHead>
                <TableHead className="py-2 text-[9px] text-qm-muted">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {authorisationRows.map((row) => (
                <TableRow className="border-[#f1f1f1] hover:bg-[#fcfcfc]" key={row.id}>
                  <TableCell className="px-5 py-2">{row.reference}</TableCell>
                  <TableCell className="py-2">{row.type}</TableCell>
                  <TableCell className="py-2">
                    <span className="flex items-center gap-2">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#fff6f6] text-[9px] font-bold text-qm-brand">
                        {row.customer === '—' ? '—' : row.customer.slice(0, 2).toUpperCase()}
                      </span>
                      {row.customer}
                    </span>
                  </TableCell>
                  <TableCell className="whitespace-nowrap py-2">{row.amount === undefined ? '—' : formatCurrency(row.amount)}</TableCell>
                  <TableCell className="py-2">{row.initiator}</TableCell>
                  <TableCell className="py-2">
                    <span className="rounded-full bg-[#fff3df] px-2 py-1 text-[9px] text-[#c87800]">{row.status}</span>
                  </TableCell>
                </TableRow>
              ))}
              {isAuthorisationLoading && authorisationRows.length === 0 ? (
                <TableRow><TableCell className="px-5 py-8 text-center text-qm-muted" colSpan={6}>Loading pending requests…</TableCell></TableRow>
              ) : null}
              {!isAuthorisationLoading && authorisationRows.length === 0 && authorisationErrors.length === 0 ? (
                <TableRow><TableCell className="px-5 py-8 text-center text-qm-muted" colSpan={6}>No pending authorisation records.</TableCell></TableRow>
              ) : null}
              {authorisationErrors.map((message, index) => (
                <TableRow key={`error-${index}`}>
                  <TableCell className="px-5 py-2 text-qm-brand" colSpan={6} role="alert">{message}</TableCell>
                </TableRow>
              ))}
              {countOnlyResults.map(([label, count]) => (
                <TableRow key={`count-${label}`}>
                  <TableCell className="px-5 py-2 text-qm-muted" colSpan={6} role="status">
                    {label}: {formatCount(count)} pending; this endpoint returned a count without individual record details.
                  </TableCell>
                </TableRow>
              ))}
              {isAuthorisationLoading && authorisationRows.length > 0 ? (
                <TableRow><TableCell className="px-5 py-2 text-center text-qm-muted" colSpan={6}>Loading remaining pending requests…</TableCell></TableRow>
              ) : null}
            </TableBody>
          </Table>
        </div>
      </section>
    </section>
  )
}

export default PublicDashboardView
