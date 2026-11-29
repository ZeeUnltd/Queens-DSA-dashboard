import { Download, Search, Users, BriefcaseBusiness, ShieldAlert, UserRound } from 'lucide-react'
import { Fragment, useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import {
  blockCustomer,
  exportCustomersCsv,
  getApprovedRegistrations,
  getCustomerTypeSplit,
  getRejectedRegistrations,
  placeLien,
  releaseLien,
  restrictCustomer,
  unblockCustomer,
  unrestrictCustomer,
} from '../../../../lib/api-client'
import type { CustomerRegistration } from '../../../../types/admin'

const PAGE_SIZE = 8

type CustomerActionVariables =
  | { customerId: string; action: 'restrict' | 'unrestrict' | 'block' | 'unblock' | 'release-lien' }
  | { customerId: string; action: 'lien'; amount: number; reason: string }

function formatNaira(value: number) {
  return value.toLocaleString('en-NG', { style: 'currency', currency: 'NGN' })
}

function getCustomerStatus(customer: CustomerRegistration) {
  return customer.accountStatus || customer.status
}

function StatusBadge({ status }: { status: string }) {
  const normalized = status.toLowerCase()
  const style = normalized === 'active' || normalized === 'approved'
    ? 'bg-[#e5f9ef] text-[#15b75c]'
    : normalized === 'restricted'
      ? 'bg-[#fff4e5] text-[#d98a19]'
      : normalized === 'lien' || normalized === 'liened'
        ? 'bg-[#fbedff] text-[#b63bd4]'
        : normalized === 'blocked' || normalized === 'rejected'
          ? 'bg-[#fff0f0] text-qm-brand'
          : 'bg-[#f3f3f3] text-qm-muted'

  return <Badge className={`border-0 text-[9px] font-medium capitalize ${style}`}>{status}</Badge>
}

type SummaryCardProps = {
  label: string
  value?: number
  detail?: string
  icon: typeof Users
  isFeatured?: boolean
  isPending?: boolean
  error?: Error | null
}

function SummaryCard({ label, value, detail, icon: Icon, isFeatured, isPending, error }: SummaryCardProps) {
  return (
    <article className={`rounded-xl border p-3.5 ${isFeatured ? 'border-qm-brand bg-qm-brand text-white' : 'border-[#eeeeee] bg-white text-qm-ink'}`}>
      <div className={`flex items-center gap-2 text-[10px] ${isFeatured ? 'text-white' : 'text-qm-muted'}`}>
        <Icon className={`h-3.5 w-3.5 ${isFeatured ? 'text-white' : 'text-qm-brand'}`} aria-hidden="true" />
        <h2>{label}</h2>
      </div>
      {isPending ? (
        <div className={`mt-3 h-6 w-16 animate-pulse rounded ${isFeatured ? 'bg-white/25' : 'bg-[#f3f3f3]'}`} aria-busy="true" aria-label={`Loading ${label}`} />
      ) : error ? (
        <p className="mt-2 text-xs" role="alert">{error.message}</p>
      ) : value !== undefined ? (
        <>
          <strong className="mt-2 block text-xl font-bold">{value.toLocaleString('en-NG')}</strong>
          {detail ? <p className={`mt-1 text-[9px] ${isFeatured ? 'text-white/90' : 'text-qm-muted'}`}>{detail}</p> : null}
        </>
      ) : (
        <p className="mt-2 text-xs text-qm-muted">No data available</p>
      )}
    </article>
  )
}

function CustomersView() {
  const queryClient = useQueryClient()
  const [query, setQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [tierFilter, setTierFilter] = useState('all')
  const [currentPage, setCurrentPage] = useState(1)
  const [expandedCustomer, setExpandedCustomer] = useState<string | null>(null)
  const [isExporting, setIsExporting] = useState(false)
  const [lienAmount, setLienAmount] = useState('')
  const [lienReason, setLienReason] = useState('')
  const [pendingAction, setPendingAction] = useState<CustomerActionVariables | null>(null)

  const approved = useQuery({ queryKey: ['customers', 'approved'], queryFn: getApprovedRegistrations })
  const rejected = useQuery({ queryKey: ['customers', 'rejected'], queryFn: getRejectedRegistrations })
  const customerTypeSplit = useQuery({ queryKey: ['dashboard', 'customer-type-split'], queryFn: getCustomerTypeSplit })
  const customers: CustomerRegistration[] = useMemo(
    () => [...(approved.data ?? []), ...(rejected.data ?? [])],
    [approved.data, rejected.data],
  )
  const listError = approved.error ?? rejected.error
  const listLoading = approved.isPending || rejected.isPending
  const actionMutation = useMutation({
    mutationFn: async (variables: CustomerActionVariables) => {
      switch (variables.action) {
        case 'restrict': return restrictCustomer(variables.customerId)
        case 'unrestrict': return unrestrictCustomer(variables.customerId)
        case 'block': return blockCustomer(variables.customerId)
        case 'unblock': return unblockCustomer(variables.customerId)
        case 'lien': return placeLien(variables.customerId, { amount: variables.amount, reason: variables.reason })
        case 'release-lien': return releaseLien(variables.customerId)
      }
    },
    onSuccess: async (result, variables) => {
      toast.success(result?.message || 'Customer account updated')
      setPendingAction(null)
      setLienAmount('')
      setLienReason('')
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['customers', 'approved'] }),
        queryClient.invalidateQueries({ queryKey: ['customers', 'rejected'] }),
      ])
      setExpandedCustomer(variables.customerId)
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : 'Unable to update customer'),
  })
  const requestAction = (action: CustomerActionVariables) => setPendingAction(action)
  const statuses = useMemo(
    () => [...new Set(customers.map(getCustomerStatus))].sort(),
    [customers],
  )
  const tiers = useMemo(
    () => [...new Set(customers.map((customer) => customer.tier).filter((tier): tier is string | number => tier !== undefined))].sort(),
    [customers],
  )
  const filteredCustomers = useMemo(() => {
    const search = query.trim().toLowerCase()
    return customers.filter((customer) => {
      const matchesSearch = !search || [
        customer.fullName,
        customer.customerId,
        customer.phoneNumber,
        customer.accountNumber ?? '',
      ].some((value) => value.toLowerCase().includes(search))
      const matchesType = typeFilter === 'all' || customer.customerType.toLowerCase() === typeFilter
      const matchesStatus = statusFilter === 'all' || getCustomerStatus(customer).toLowerCase() === statusFilter
      const matchesTier = tierFilter === 'all' || String(customer.tier) === tierFilter
      return matchesSearch && matchesType && matchesStatus && matchesTier
    })
  }, [customers, query, statusFilter, tierFilter, typeFilter])
  const totalPages = Math.max(1, Math.ceil(filteredCustomers.length / PAGE_SIZE))
  const visibleCustomers = filteredCustomers.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)
  async function handleExport() {
    setIsExporting(true)
    try {
      const { blob, fileName } = await exportCustomersCsv()
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = fileName
      link.click()
      URL.revokeObjectURL(url)
      toast.success('Customers CSV downloaded')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to export customers CSV')
    } finally {
      setIsExporting(false)
    }
  }

  const updateFilter = (setter: (value: string) => void, value: string) => {
    setter(value)
    setCurrentPage(1)
  }

  return (
    <section className="space-y-4">
      <header className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-[-0.03em] text-qm-ink">Customers</h1>
          <p className="mt-1 text-xs text-qm-muted">View profiles, monitor account types and manage account status.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex h-9 min-w-0 flex-1 items-center gap-2 rounded-full bg-[#fafafa] px-3 text-xs text-qm-muted sm:w-[225px] sm:flex-none">
            <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="sr-only">Search name or account number</span>
            <input
              className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-qm-muted"
              placeholder="Search name or account number"
              type="search"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value)
                setCurrentPage(1)
              }}
            />
          </label>
          <Button
            className="h-9 rounded-full bg-qm-brand px-4 text-[10px] hover:bg-qm-brand-hover"
            disabled={isExporting}
            type="button"
            onClick={() => void handleExport()}
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            {isExporting ? 'Exporting…' : 'Export CSV'}
          </Button>
        </div>
      </header>

      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        <SummaryCard
          label="Total Customers"
          value={customerTypeSplit.data?.total}
          isPending={customerTypeSplit.isPending}
          error={customerTypeSplit.error}
          icon={Users}
          isFeatured
        />
        <SummaryCard
          label="Personal Accounts"
          value={customerTypeSplit.data?.individual}
          isPending={customerTypeSplit.isPending}
          error={customerTypeSplit.error}
          icon={UserRound}
        />
        <SummaryCard
          label="Business Accounts"
          value={customerTypeSplit.data?.corporate}
          isPending={customerTypeSplit.isPending}
          error={customerTypeSplit.error}
          icon={BriefcaseBusiness}
        />
        <SummaryCard
          label="Restricted / Blocked / Lien"
          value={listLoading ? undefined : customers.filter((customer) => ['restricted', 'blocked', 'lien', 'liened'].includes(getCustomerStatus(customer).toLowerCase())).length}
          detail={listError ? undefined : 'Across loaded registrations'}
          icon={ShieldAlert}
          isPending={listLoading}
          error={listError}
        />
      </div>

      <div className="flex flex-wrap justify-end gap-2">
        <label className="sr-only" htmlFor="customer-type-filter">Filter by account type</label>
        <select
          className="h-8 rounded-full border border-[#eeeeee] bg-white px-3 text-[10px] text-qm-muted outline-none focus-visible:ring-2 focus-visible:ring-qm-brand/30"
          id="customer-type-filter"
          value={typeFilter}
          onChange={(event) => updateFilter(setTypeFilter, event.target.value)}
        >
          <option value="all">All types</option>
          <option value="individual">Personal</option>
          <option value="corporate">Business</option>
        </select>
        <label className="sr-only" htmlFor="customer-status-filter">Filter by status</label>
        <select
          className="h-8 rounded-full border border-[#eeeeee] bg-white px-3 text-[10px] text-qm-muted outline-none focus-visible:ring-2 focus-visible:ring-qm-brand/30"
          id="customer-status-filter"
          value={statusFilter}
          onChange={(event) => updateFilter(setStatusFilter, event.target.value)}
        >
          <option value="all">All statuses</option>
          {statuses.map((status) => <option key={status} value={status.toLowerCase()}>{status}</option>)}
        </select>
        <label className="sr-only" htmlFor="customer-tier-filter">Filter by tier</label>
        <select
          className="h-8 rounded-full border border-[#eeeeee] bg-white px-3 text-[10px] text-qm-muted outline-none focus-visible:ring-2 focus-visible:ring-qm-brand/30 disabled:bg-[#fafafa]"
          disabled={tiers.length === 0}
          id="customer-tier-filter"
          value={tierFilter}
          onChange={(event) => updateFilter(setTierFilter, event.target.value)}
        >
          <option value="all">{tiers.length ? 'All tiers' : 'Tier unavailable'}</option>
          {tiers.map((tier) => <option key={tier} value={String(tier)}>Tier {tier}</option>)}
        </select>
      </div>

      <p className="text-[10px] text-qm-muted" role="status">Live customer data</p>

      <div className="overflow-hidden rounded-xl border border-[#eeeeee]">
        <Table className="min-w-[900px] text-[10px]">
          <TableHeader>
            <TableRow className="border-[#f1f1f1] hover:bg-transparent">
              <TableHead className="px-4 py-2 text-[9px] text-qm-muted">Customer</TableHead>
              <TableHead className="py-2 text-[9px] text-qm-muted">Account Type</TableHead>
              <TableHead className="py-2 text-[9px] text-qm-muted">Tier</TableHead>
              <TableHead className="py-2 text-[9px] text-qm-muted">Products</TableHead>
              <TableHead className="py-2 text-right text-[9px] text-qm-muted">Amount</TableHead>
              <TableHead className="py-2 text-[9px] text-qm-muted">Status</TableHead>
              <TableHead className="py-2 text-[9px] text-qm-muted">Actions</TableHead>
              <TableHead className="px-4 py-2 text-right text-[9px] text-qm-muted">Details</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {listLoading ? (
              <TableRow><TableCell className="px-4 py-10 text-center text-xs text-qm-muted" colSpan={8}>Loading customers…</TableCell></TableRow>
            ) : listError ? (
              <TableRow><TableCell className="px-4 py-10 text-center text-xs text-qm-brand" colSpan={8} role="alert">{listError.message}</TableCell></TableRow>
            ) : visibleCustomers.map((customer) => {
                  const isExpanded = expandedCustomer === customer.customerId
                  const products = Array.isArray(customer.products) ? customer.products.join(', ') : customer.products
                  const status = getCustomerStatus(customer).toLowerCase()
                  return (
                    <Fragment key={customer.customerId}>
                      <TableRow className="border-[#f1f1f1] hover:bg-[#fcfcfc]">
                        <TableCell className="px-4 py-2.5">
                          <span className="flex items-center gap-2">
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#fff6f6] text-[9px] font-bold text-qm-brand">
                              {customer.fullName.slice(0, 2).toUpperCase()}
                            </span>
                            <span>
                              <strong className="block text-[10px] text-qm-ink">{customer.fullName}</strong>
                              <span className="block text-[9px] text-qm-muted">{customer.accountNumber ?? customer.phoneNumber}</span>
                            </span>
                          </span>
                        </TableCell>
                        <TableCell>
                          <Badge className={`border-0 text-[9px] font-medium ${customer.customerType.toLowerCase() === 'corporate' ? 'bg-[#fff0f0] text-qm-brand' : 'bg-[#edf3ff] text-[#3b6fdc]'}`}>
                            {customer.customerType.toLowerCase() === 'corporate' ? 'Business' : 'Personal'}
                          </Badge>
                        </TableCell>
                        <TableCell className="whitespace-nowrap">{customer.tier ? `Tier ${customer.tier}` : '—'}</TableCell>
                        <TableCell className="max-w-52 truncate">{products || '—'}</TableCell>
                        <TableCell className="text-right font-medium">{customer.amount === undefined ? '—' : formatNaira(customer.amount)}</TableCell>
                        <TableCell><StatusBadge status={getCustomerStatus(customer)} /></TableCell>
                        <TableCell className="whitespace-nowrap">
                          <span className="flex items-center gap-2">
                            <button
                              className="font-medium text-qm-brand hover:underline disabled:opacity-50"
                              disabled={actionMutation.isPending}
                              type="button"
                              onClick={() => requestAction({ customerId: customer.customerId, action: status === 'restricted' ? 'unrestrict' : 'restrict' })}
                            >
                              {status === 'restricted' ? 'Unrestrict' : 'Restrict'}
                            </button>
                            <button
                              className="font-medium text-qm-brand hover:underline disabled:opacity-50"
                              disabled={actionMutation.isPending}
                              type="button"
                              onClick={() => requestAction({ customerId: customer.customerId, action: status === 'blocked' ? 'unblock' : 'block' })}
                            >
                              {status === 'blocked' ? 'Unblock' : 'Block'}
                            </button>
                            <button
                              className="font-medium text-qm-brand hover:underline disabled:opacity-50"
                              disabled={actionMutation.isPending}
                              type="button"
                              onClick={() => {
                                if (status === 'lien' || status === 'liened') requestAction({ customerId: customer.customerId, action: 'release-lien' })
                                else setExpandedCustomer(customer.customerId)
                              }}
                            >
                              {status === 'lien' || status === 'liened' ? 'Release lien' : 'Place lien'}
                            </button>
                          </span>
                        </TableCell>
                        <TableCell className="px-4 text-right">
                          <button
                            className="font-semibold text-qm-brand hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-qm-brand/30"
                            type="button"
                            aria-expanded={isExpanded}
                            onClick={() => setExpandedCustomer(isExpanded ? null : customer.customerId)}
                          >
                            {isExpanded ? 'Hide Details' : 'View Details'}
                          </button>
                        </TableCell>
                      </TableRow>
                      {isExpanded ? (
                        <TableRow className="border-[#f1f1f1] bg-[#fcfcfc]">
                          <TableCell className="px-4 py-3 text-[10px] text-qm-muted" colSpan={8}>
                            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                              <span><strong className="text-qm-ink">Customer ID:</strong> {customer.customerId}</span>
                              <span><strong className="text-qm-ink">Phone:</strong> {customer.phoneNumber}</span>
                              <span><strong className="text-qm-ink">Email:</strong> {customer.email || '—'}</span>
                              <span><strong className="text-qm-ink">Branch:</strong> {customer.branch || '—'}</span>
                            </div>
                            {status !== 'lien' && status !== 'liened' ? (
                              <form
                                className="mt-4 flex flex-wrap items-end gap-3 border-t border-[#eeeeee] pt-3"
                                onSubmit={(event) => {
                                  event.preventDefault()
                                  requestAction({
                                    customerId: customer.customerId,
                                    action: 'lien',
                                    amount: Number(lienAmount),
                                    reason: lienReason.trim(),
                                  })
                                }}
                              >
                                <label className="flex flex-col gap-1">
                                  <span className="text-[9px] font-medium text-qm-ink">Lien amount</span>
                                  <input className="h-8 w-36 rounded-md border border-[#eeeeee] px-2 text-[10px]" type="number" min="0.01" step="0.01" required value={lienAmount} onChange={(event) => setLienAmount(event.target.value)} />
                                </label>
                                <label className="flex min-w-48 flex-1 flex-col gap-1">
                                  <span className="text-[9px] font-medium text-qm-ink">Reason</span>
                                  <input className="h-8 rounded-md border border-[#eeeeee] px-2 text-[10px]" type="text" required value={lienReason} onChange={(event) => setLienReason(event.target.value)} />
                                </label>
                                <Button className="h-8 rounded-full bg-qm-brand px-3 text-[10px] hover:bg-qm-brand-hover" disabled={actionMutation.isPending} type="submit">
                                  {actionMutation.isPending ? 'Saving…' : 'Place Lien'}
                                </Button>
                              </form>
                            ) : null}
                          </TableCell>
                        </TableRow>
                      ) : null}
                    </Fragment>
                  )
                })}
            {!listLoading && !listError && filteredCustomers.length === 0 ? (
              <TableRow>
                <TableCell className="px-4 py-10 text-center text-xs text-qm-muted" colSpan={8}>
                  No customers match your search and filters.
                </TableCell>
              </TableRow>
            ) : null}
          </TableBody>
        </Table>
        <div className="flex items-center justify-between border-t border-[#f1f1f1] px-4 py-2">
          <button
            className="rounded-md border border-[#eeeeee] px-2.5 py-1 text-[9px] text-qm-muted disabled:opacity-40"
            type="button"
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
          >
            ← Previous
          </button>
          <div className="flex items-center gap-1" aria-label="Customer pages">
            {Array.from({ length: totalPages }, (_, index) => index + 1).map((page) => (
              <button
                key={page}
                className={`h-6 min-w-6 rounded-md px-1 text-[9px] ${currentPage === page ? 'bg-[#fff0f0] font-semibold text-qm-brand' : 'text-qm-muted hover:bg-[#fafafa]'}`}
                type="button"
                aria-current={currentPage === page ? 'page' : undefined}
                onClick={() => setCurrentPage(page)}
              >
                {page}
              </button>
            ))}
          </div>
          <button
            className="rounded-md border border-[#eeeeee] px-2.5 py-1 text-[9px] text-qm-muted disabled:opacity-40"
            type="button"
            disabled={currentPage >= totalPages}
            onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}
          >
            Next →
          </button>
        </div>
      </div>

      {pendingAction ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !actionMutation.isPending) setPendingAction(null) }}>
          <section className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl" role="alertdialog" aria-modal="true" aria-labelledby="customer-action-title">
            <h2 className="text-base font-semibold text-qm-ink" id="customer-action-title">
              Confirm {pendingAction.action === 'release-lien' ? 'lien release' : pendingAction.action === 'lien' ? 'lien placement' : pendingAction.action}
            </h2>
            <p className="mt-3 text-sm text-qm-muted">
              {pendingAction.action === 'lien'
                ? `Place a lien of ${formatNaira(pendingAction.amount)} on ${customers.find((customer) => customer.customerId === pendingAction.customerId)?.fullName ?? 'this customer'}? Reason: ${pendingAction.reason}`
                : `Apply this action to ${customers.find((customer) => customer.customerId === pendingAction.customerId)?.fullName ?? 'this customer'}?`}
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <Button className="rounded-full border border-[#eeeeee] bg-white px-4 text-xs text-qm-ink hover:bg-[#fafafa]" type="button" disabled={actionMutation.isPending} onClick={() => setPendingAction(null)}>Cancel</Button>
              <Button className="rounded-full bg-qm-brand px-4 text-xs hover:bg-qm-brand-hover" type="button" disabled={actionMutation.isPending} onClick={() => actionMutation.mutate(pendingAction)}>
                {actionMutation.isPending ? 'Saving…' : 'Confirm'}
              </Button>
            </div>
          </section>
        </div>
      ) : null}
    </section>
  )
}

export default CustomersView
