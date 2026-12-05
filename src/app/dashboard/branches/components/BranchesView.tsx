import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Download, Eye, Plus, X } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import backdropScenery from '../../../../assets/backdrop-scenery.png'
import { getBranchPerformance, getBranchSummary } from '../../../../lib/api-client'
import type { BranchPerformanceRow, BranchSummaryRow } from '../../../../types/admin'

type BranchTab = 'summary' | 'performance'
type BranchDialog =
  | { kind: 'new-branch' }
  | { kind: 'summary'; branch: BranchSummaryRow }
  | { kind: 'performance'; branch: BranchPerformanceRow }

function formatCurrency(value: number) {
  return value.toLocaleString('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 2 })
}

function downloadCsv(filename: string, rows: Record<string, string | number>[]) {
  const [firstRow] = rows
  if (!firstRow) {
    toast.error('There is no branch data to export')
    return
  }
  const columns = Object.keys(firstRow)
  const escapeCsv = (value: string | number) => `"${String(value).replaceAll('"', '""')}"`
  const csv = [
    columns.map(escapeCsv).join(','),
    ...rows.map((row) => columns.map((column) => escapeCsv(row[column] ?? '')).join(',')),
  ].join('\r\n')
  const link = document.createElement('a')
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
  toast.success('Branch report downloaded')
}

function BranchesView() {
  const [activeTab, setActiveTab] = useState<BranchTab>('summary')
  const [dialog, setDialog] = useState<BranchDialog | null>(null)
  const summary = useQuery({ queryKey: ['branches', 'summary'], queryFn: getBranchSummary })
  const performance = useQuery({ queryKey: ['branches', 'performance'], queryFn: getBranchPerformance })
  const summaryRows = summary.data ?? []
  const performanceRows = performance.data ?? []
  const summaryCards = [
    { label: 'Total Branches', value: summary.data ? summaryRows.length.toLocaleString('en-NG') : undefined },
    { label: 'Active Branches', value: summary.data ? summaryRows.filter((branch) => branch.status.toLowerCase() === 'active').length.toLocaleString('en-NG') : undefined },
    { label: 'Total Customers', value: summary.data ? summaryRows.reduce((total, branch) => total + branch.totalCustomers, 0).toLocaleString('en-NG') : undefined },
    { label: 'Total Balance', value: summary.data ? formatCurrency(summaryRows.reduce((total, branch) => total + branch.totalBalance, 0)) : undefined },
  ]

  function exportSummary() {
    downloadCsv('branch-summary.csv', summaryRows.map((branch) => ({
      branchId: branch.branchId,
      branchName: branch.branchName,
      location: branch.location,
      manager: branch.manager ?? '',
      status: branch.status,
      totalCustomers: branch.totalCustomers,
      totalBalance: branch.totalBalance,
    })))
  }

  function exportPerformance() {
    downloadCsv('branch-performance.csv', performanceRows.map((branch) => ({
      branchId: branch.branchId,
      branchName: branch.branchName,
      location: branch.location,
      accountsOpened: branch.accountsOpened,
      totalDeposits: branch.totalDeposits,
      totalWithdrawals: branch.totalWithdrawals,
      activeCustomers: branch.activeCustomers,
      dsa: branch.dsa,
      period: branch.period ?? '',
    })))
  }

  return (
    <section className="space-y-4">
      <header className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-[-0.03em] text-qm-ink">Branch Management</h1>
          <p className="mt-1 text-[10px] text-qm-muted">Branch summaries and performance.</p>
        </div>
        <Button
          className="h-8 shrink-0 rounded-full bg-qm-brand px-3 text-[9px] hover:bg-qm-brand-hover"
          type="button"
          onClick={() => setDialog({ kind: 'new-branch' })}
        >
          <Plus className="h-3 w-3" aria-hidden="true" />
          New Branch
        </Button>
      </header>

      <p className="text-[9px] text-qm-muted" role="status">Live branch data</p>

      <div className="grid gap-2" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))' }}>
        {summaryCards.map((card, index) => {
          const isFeatured = index === 0
          return (
            <article
              className={`min-h-[65px] rounded-xl border p-3 ${isFeatured ? 'border-qm-brand bg-qm-brand text-white' : 'border-[#eeeeee] bg-white text-qm-ink'}`}
              key={card.label}
              style={isFeatured ? {
                backgroundImage: `linear-gradient(rgba(182, 0, 0, 0.9), rgba(182, 0, 0, 0.9)), url(${backdropScenery})`,
                backgroundSize: '100px',
              } : undefined}
            >
              <h2 className={`text-[9px] ${isFeatured ? 'text-white' : 'text-qm-muted'}`}>{card.label}</h2>
              {summary.isPending ? (
                <div className={`mt-2 h-6 w-20 animate-pulse rounded ${isFeatured ? 'bg-white/25' : 'bg-[#f3f3f3]'}`} aria-busy="true" aria-label={`Loading ${card.label}`} />
              ) : summary.error ? (
                <p className="mt-2 text-[10px]" role="alert">{summary.error.message}</p>
              ) : (
                <strong className="mt-2 block text-xl font-bold">{card.value ?? '—'}</strong>
              )}
            </article>
          )
        })}
      </div>

      <div className="flex items-center justify-between gap-3">
        <div className="flex gap-5 border-b border-[#eeeeee]" role="tablist" aria-label="Branch data">
          {(['summary', 'performance'] as BranchTab[]).map((tab) => (
            <button
              className={`border-b-2 px-1 pb-2 text-[10px] font-medium capitalize ${activeTab === tab ? 'border-qm-brand text-qm-brand' : 'border-transparent text-qm-muted hover:text-qm-ink'}`}
              key={tab}
              type="button"
              role="tab"
              aria-selected={activeTab === tab}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </button>
          ))}
        </div>
        <Button className="h-8 rounded-full border border-[#eeeeee] bg-white px-3 text-[9px] text-qm-ink hover:bg-[#fafafa]" type="button" onClick={activeTab === 'summary' ? exportSummary : exportPerformance}>
          <Download className="h-3 w-3" aria-hidden="true" />
          Export CSV
        </Button>
      </div>

      {activeTab === 'summary' ? (
        <div className="overflow-x-auto rounded-xl border border-[#eeeeee]" role="tabpanel">
          <Table className="min-w-[760px] text-[9px]">
            <TableHeader><TableRow className="border-[#f1f1f1] hover:bg-transparent">
              <TableHead className="px-3 py-2 text-[9px] text-qm-muted">Branch</TableHead>
              <TableHead className="py-2 text-[9px] text-qm-muted">Location</TableHead>
              <TableHead className="py-2 text-[9px] text-qm-muted">Manager</TableHead>
              <TableHead className="py-2 text-[9px] text-qm-muted">Customers</TableHead>
              <TableHead className="py-2 text-[9px] text-qm-muted">Total Balance</TableHead>
              <TableHead className="py-2 text-[9px] text-qm-muted">Status</TableHead>
              <TableHead className="px-3 py-2 text-right text-[9px] text-qm-muted">Report</TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {summary.isPending ? <TableRow><TableCell className="p-8 text-center text-qm-muted" colSpan={7}>Loading branch summary…</TableCell></TableRow> : null}
              {summary.error ? <TableRow><TableCell className="p-8 text-center text-qm-brand" colSpan={7} role="alert">{summary.error.message}</TableCell></TableRow> : null}
              {summary.data?.map((branch) => (
                <TableRow className="border-[#f1f1f1] hover:bg-[#fcfcfc]" key={branch.branchId}>
                  <TableCell className="whitespace-nowrap px-3 py-3 font-semibold text-qm-ink">{branch.branchName}</TableCell>
                  <TableCell className="whitespace-nowrap py-3 text-qm-ink">{branch.location}</TableCell>
                  <TableCell className="whitespace-nowrap py-3 text-qm-ink">{branch.manager || '—'}</TableCell>
                  <TableCell className="py-3 text-qm-ink">{branch.totalCustomers.toLocaleString('en-NG')}</TableCell>
                  <TableCell className="whitespace-nowrap py-3 text-qm-ink">{formatCurrency(branch.totalBalance)}</TableCell>
                  <TableCell className="py-3 capitalize text-qm-ink">{branch.status}</TableCell>
                  <TableCell className="px-3 py-3 text-right">
                    <button className="rounded-sm text-qm-muted hover:text-qm-brand focus:outline-none focus-visible:ring-2 focus-visible:ring-qm-brand/30" type="button" aria-label={`View ${branch.branchName} summary`} onClick={() => setDialog({ kind: 'summary', branch })}>
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </TableCell>
                </TableRow>
              ))}
              {summary.data?.length === 0 ? <TableRow><TableCell className="p-8 text-center text-qm-muted" colSpan={7}>No branch summary data.</TableCell></TableRow> : null}
            </TableBody>
          </Table>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-[#eeeeee]" role="tabpanel">
          <Table className="min-w-[900px] text-[9px]">
            <TableHeader><TableRow className="border-[#f1f1f1] hover:bg-transparent">
              <TableHead className="px-3 py-2 text-[9px] text-qm-muted">Branch</TableHead>
              <TableHead className="py-2 text-[9px] text-qm-muted">Location</TableHead>
              <TableHead className="py-2 text-[9px] text-qm-muted">Accounts Opened</TableHead>
              <TableHead className="py-2 text-[9px] text-qm-muted">Total Deposits</TableHead>
              <TableHead className="py-2 text-[9px] text-qm-muted">Total Withdrawals</TableHead>
              <TableHead className="py-2 text-[9px] text-qm-muted">Active Customers</TableHead>
              <TableHead className="py-2 text-[9px] text-qm-muted">DSAs</TableHead>
              <TableHead className="px-3 py-2 text-right text-[9px] text-qm-muted">Report</TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {performance.isPending ? <TableRow><TableCell className="p-8 text-center text-qm-muted" colSpan={8}>Loading branch performance…</TableCell></TableRow> : null}
              {performance.error ? <TableRow><TableCell className="p-8 text-center text-qm-brand" colSpan={8} role="alert">{performance.error.message}</TableCell></TableRow> : null}
              {performance.data?.map((branch) => (
                <TableRow className="border-[#f1f1f1] hover:bg-[#fcfcfc]" key={branch.branchId}>
                  <TableCell className="whitespace-nowrap px-3 py-3 font-semibold text-qm-ink">{branch.branchName}</TableCell>
                  <TableCell className="whitespace-nowrap py-3 text-qm-ink">{branch.location}</TableCell>
                  <TableCell className="py-3 text-qm-ink">{branch.accountsOpened.toLocaleString('en-NG')}</TableCell>
                  <TableCell className="whitespace-nowrap py-3 text-qm-ink">{formatCurrency(branch.totalDeposits)}</TableCell>
                  <TableCell className="whitespace-nowrap py-3 text-qm-ink">{formatCurrency(branch.totalWithdrawals)}</TableCell>
                  <TableCell className="py-3 text-qm-ink">{branch.activeCustomers.toLocaleString('en-NG')}</TableCell>
                  <TableCell className="py-3 text-qm-ink">{branch.dsa.toLocaleString('en-NG')}</TableCell>
                  <TableCell className="px-3 py-3 text-right">
                    <button className="rounded-sm text-qm-muted hover:text-qm-brand focus:outline-none focus-visible:ring-2 focus-visible:ring-qm-brand/30" type="button" aria-label={`View ${branch.branchName} performance`} onClick={() => setDialog({ kind: 'performance', branch })}>
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </TableCell>
                </TableRow>
              ))}
              {performance.data?.length === 0 ? <TableRow><TableCell className="p-8 text-center text-qm-muted" colSpan={8}>No branch performance data.</TableCell></TableRow> : null}
            </TableBody>
          </Table>
        </div>
      )}

      {dialog ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setDialog(null)
          }}
        >
          <section className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl" role="dialog" aria-modal="true" aria-labelledby="branch-dialog-title">
            <header className="flex items-start justify-between gap-4">
              <h2 className="text-base font-semibold text-qm-ink" id="branch-dialog-title">
                {dialog.kind === 'new-branch'
                  ? 'New Branch'
                  : `${dialog.branch.branchName} ${dialog.kind === 'summary' ? 'Summary' : 'Performance'}`}
              </h2>
              <button className="rounded-full p-1 text-qm-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-qm-brand/30" type="button" aria-label="Close dialog" onClick={() => setDialog(null)}>
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </header>
            {dialog.kind === 'new-branch' ? (
              <p className="mt-3 text-sm text-qm-muted">Branch creation is not supported by the available API.</p>
            ) : dialog.kind === 'summary' ? (
              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex justify-between gap-4"><dt className="text-qm-muted">Location</dt><dd className="font-medium text-qm-ink">{dialog.branch.location}</dd></div>
                <div className="flex justify-between gap-4"><dt className="text-qm-muted">Manager</dt><dd className="font-medium text-qm-ink">{dialog.branch.manager || '—'}</dd></div>
                <div className="flex justify-between gap-4"><dt className="text-qm-muted">Customers</dt><dd className="font-medium text-qm-ink">{dialog.branch.totalCustomers.toLocaleString('en-NG')}</dd></div>
                <div className="flex justify-between gap-4"><dt className="text-qm-muted">Total Balance</dt><dd className="font-medium text-qm-ink">{formatCurrency(dialog.branch.totalBalance)}</dd></div>
              </dl>
            ) : (
              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex justify-between gap-4"><dt className="text-qm-muted">Accounts Opened</dt><dd className="font-medium text-qm-ink">{dialog.branch.accountsOpened.toLocaleString('en-NG')}</dd></div>
                <div className="flex justify-between gap-4"><dt className="text-qm-muted">Total Deposits</dt><dd className="font-medium text-qm-ink">{formatCurrency(dialog.branch.totalDeposits)}</dd></div>
                <div className="flex justify-between gap-4"><dt className="text-qm-muted">Total Withdrawals</dt><dd className="font-medium text-qm-ink">{formatCurrency(dialog.branch.totalWithdrawals)}</dd></div>
                <div className="flex justify-between gap-4"><dt className="text-qm-muted">Active Customers</dt><dd className="font-medium text-qm-ink">{dialog.branch.activeCustomers.toLocaleString('en-NG')}</dd></div>
                <div className="flex justify-between gap-4"><dt className="text-qm-muted">DSAs</dt><dd className="font-medium text-qm-ink">{dialog.branch.dsa.toLocaleString('en-NG')}</dd></div>
              </dl>
            )}
            <div className="mt-5 flex justify-end">
              <Button className="rounded-full bg-qm-brand px-5 text-xs hover:bg-qm-brand-hover" type="button" onClick={() => setDialog(null)}>Close</Button>
            </div>
          </section>
        </div>
      ) : null}
    </section>
  )
}

export default BranchesView
