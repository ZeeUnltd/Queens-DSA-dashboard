import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import backdropScenery from '../../../../assets/backdrop-scenery.png'
import { getAutoDebitRecords, getProductStatsSummary } from '../../../../lib/api-client'
import type { AutoDebitRecord } from '../../../../types/admin'
import {
  productNotificationsFixture,
  productSavingsFixture,
} from '../../../../fixtures/product-screen'

type ProductTab = 'Auto Debit' | 'Queens Stash' | 'Queens Lock' | 'My Kolo' | 'SMS Notifications'

const productTabs: ProductTab[] = ['Auto Debit', 'Queens Stash', 'Queens Lock', 'My Kolo', 'SMS Notifications']

function formatNaira(value: number) {
  return value.toLocaleString('en-NG', { style: 'currency', currency: 'NGN', minimumFractionDigits: 2 })
}

function initials(name: string) {
  return name.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()
}

function SavingsStatus({ status }: { status: 'Partial' | 'Pending' | 'Completed' }) {
  const styles = {
    Partial: 'bg-[#f4e8fb] text-[#a24ac3]',
    Pending: 'bg-[#fff2df] text-[#e99118]',
    Completed: 'bg-[#e6f7ed] text-[#22a45b]',
  }
  return <Badge className={`border-0 text-[9px] font-medium ${styles[status]}`}>{status}</Badge>
}

function CustomerCell({ name, accountNumber }: { name: string; accountNumber?: string }) {
  return (
    <span className="flex items-center gap-2">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#fff3f1] text-[9px] font-bold text-qm-brand">
        {initials(name)}
      </span>
      <span>
        <strong className="block whitespace-nowrap text-[10px] font-medium text-qm-ink">{name}</strong>
        {accountNumber ? <span className="block text-[8px] text-qm-muted">{accountNumber}</span> : null}
      </span>
    </span>
  )
}

function ProductsView() {
  const [activeTab, setActiveTab] = useState<ProductTab>('Auto Debit')
  const [notificationStates, setNotificationStates] = useState<boolean[]>(
    productNotificationsFixture.map((notification) => notification.enabled),
  )
  const summary = useQuery({ queryKey: ['products', 'summary'], queryFn: getProductStatsSummary })
  const autoDebit = useQuery({
    queryKey: ['products', 'auto-debit'],
    queryFn: getAutoDebitRecords,
    enabled: activeTab === 'Auto Debit',
  })

  return (
    <section className="space-y-4">
      <header>
        <h1 className="text-xl font-bold tracking-[-0.03em] text-qm-ink">Products</h1>
        <p className="mt-1 text-[10px] text-qm-muted">Setup status, pending authorisations and notification controls across every product.</p>
      </header>

      <div className="flex items-center gap-2 rounded-lg bg-[#f7f7f7] px-3 py-3 text-[9px] text-qm-muted">
        <span className="flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border border-qm-brand text-[8px] font-semibold text-qm-brand" aria-hidden="true">!</span>
        <p>You’re viewing as an Initiator. Raise deposits and withdrawals below for an Authoriser to review.</p>
      </div>

      <p className="text-[9px] text-qm-muted" role="status">
        {activeTab === 'Auto Debit'
          ? 'Live product summary and auto-debit data.'
          : 'This product view uses sample data. Notification switches change locally and are not saved.'}
      </p>

      <div className="grid gap-2" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))' }}>
        {summary.isPending ? (
          <p className="text-xs text-qm-muted" role="status">Loading product summary…</p>
        ) : summary.error ? (
          <p className="text-xs text-qm-brand" role="alert">{summary.error.message}</p>
        ) : summary.data?.length ? summary.data.map((product, index) => {
          const isFeatured = index === 0
          return (
            <article
              className={`min-h-[76px] rounded-xl border p-3 ${isFeatured ? 'border-qm-brand bg-qm-brand text-white' : 'border-[#eeeeee] bg-white text-qm-ink'}`}
              key={product.productName}
              style={isFeatured ? {
                backgroundImage: `linear-gradient(rgba(182, 0, 0, 0.9), rgba(182, 0, 0, 0.9)), url(${backdropScenery})`,
                backgroundSize: '100px',
              } : undefined}
            >
              <h2 className={`text-[9px] ${isFeatured ? 'text-white' : 'text-qm-muted'}`}>{product.productName}</h2>
              <strong className="mt-2 block text-xl font-bold">{product.totalAccounts.toLocaleString('en-NG')}</strong>
              <p className={`mt-1 text-[8px] ${isFeatured ? 'text-white/90' : 'text-qm-muted'}`}>
                {product.activeCustomers.toLocaleString('en-NG')} active · {formatNaira(product.totalBalance)}
              </p>
            </article>
          )
        }) : <p className="text-xs text-qm-muted" role="status">No product summary data.</p>}
      </div>

      <div className="flex gap-5 overflow-x-auto border-b border-[#eeeeee]" role="tablist" aria-label="Product categories">
        {productTabs.map((tab) => (
          <button
            className={`shrink-0 border-b-2 px-1 pb-2 text-[9px] font-medium ${activeTab === tab ? 'border-qm-brand text-qm-brand' : 'border-transparent text-qm-muted hover:text-qm-ink'}`}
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

      {activeTab === 'Auto Debit' ? (
        <div className="overflow-x-auto rounded-xl border border-[#eeeeee]">
          <Table className="min-w-[820px] text-[9px]">
            <TableHeader><TableRow className="border-[#f1f1f1] hover:bg-transparent">
              <TableHead className="px-3 py-2 text-[9px] text-qm-muted">Customer</TableHead>
              <TableHead className="py-2 text-[9px] text-qm-muted">Product</TableHead>
              <TableHead className="py-2 text-[9px] text-qm-muted">Amount</TableHead>
              <TableHead className="py-2 text-[9px] text-qm-muted">Frequency</TableHead>
              <TableHead className="py-2 text-[9px] text-qm-muted">Next Debit</TableHead>
              <TableHead className="px-3 py-2 text-right text-[9px] text-qm-muted">Status</TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {autoDebit.isPending ? <TableRow><TableCell className="p-8 text-center text-qm-muted" colSpan={6}>Loading auto-debit records…</TableCell></TableRow> : null}
              {autoDebit.error ? <TableRow><TableCell className="p-8 text-center text-qm-brand" colSpan={6} role="alert">{autoDebit.error.message}</TableCell></TableRow> : null}
              {autoDebit.data?.map((row: AutoDebitRecord) => (
                <TableRow className="border-[#f1f1f1] hover:bg-[#fcfcfc]" key={row.mandateId}>
                  <TableCell className="px-3 py-2"><CustomerCell name={row.customerName} accountNumber={row.accountNumber} /></TableCell>
                  <TableCell className="whitespace-nowrap py-2 text-qm-ink">{row.productName}</TableCell>
                  <TableCell className="whitespace-nowrap py-2 text-[9px] text-qm-ink">{formatNaira(row.amount)}</TableCell>
                  <TableCell className="py-2 text-qm-ink">{row.frequency}</TableCell>
                  <TableCell className="whitespace-nowrap py-2 text-qm-ink">{row.nextDebitDate}</TableCell>
                  <TableCell className="px-3 py-2 text-right"><Badge className={`border-0 text-[8px] font-medium capitalize ${row.status.toLowerCase() === 'active' ? 'bg-[#e6f7ed] text-[#22a45b]' : 'bg-[#fff2df] text-[#e99118]'}`}>{row.status}</Badge></TableCell>
                </TableRow>
              ))}
              {autoDebit.data?.length === 0 ? <TableRow><TableCell className="p-8 text-center text-qm-muted" colSpan={6}>No auto-debit records.</TableCell></TableRow> : null}
            </TableBody>
          </Table>
        </div>
      ) : null}

      {activeTab === 'Queens Stash' || activeTab === 'Queens Lock' || activeTab === 'My Kolo' ? (
        <div className="overflow-x-auto rounded-xl border border-[#eeeeee]">
          <Table className="min-w-[680px] text-[9px]">
            <TableHeader><TableRow className="border-[#f1f1f1] hover:bg-transparent">
              <TableHead className="px-3 py-2 text-[9px] text-qm-muted">Customer</TableHead>
              <TableHead className="py-2 text-[9px] text-qm-muted">Status</TableHead>
              <TableHead className="py-2 text-[9px] text-qm-muted">Target</TableHead>
              <TableHead className="py-2 text-[9px] text-qm-muted">Saved so far</TableHead>
              <TableHead className="py-2 text-[9px] text-qm-muted">Enrolled</TableHead>
              <TableHead className="px-3 py-2 text-right text-[9px] text-qm-muted" />
            </TableRow></TableHeader>
            <TableBody>{productSavingsFixture.map((row) => (
              <TableRow className="border-[#f1f1f1] hover:bg-[#fcfcfc]" key={row.customer}>
                <TableCell className="px-3 py-2"><CustomerCell name={row.customer} /></TableCell>
                <TableCell className="py-2"><SavingsStatus status={row.status} /></TableCell>
                <TableCell className="whitespace-nowrap py-2 text-qm-ink">{formatNaira(row.target)}</TableCell>
                <TableCell className="whitespace-nowrap py-2 text-qm-ink">{formatNaira(row.saved)}</TableCell>
                <TableCell className="whitespace-nowrap py-2 text-qm-ink">{row.enrolled}</TableCell>
                <TableCell className="px-3 py-2 text-right">
                  {row.status !== 'Completed' ? (
                    <button className="whitespace-nowrap text-[9px] font-medium text-qm-brand" disabled title="No nudge endpoint is available" type="button">Nudge</button>
                  ) : null}
                </TableCell>
              </TableRow>
            ))}</TableBody>
          </Table>
          <div className="flex items-center justify-between border-t border-[#f1f1f1] px-3 py-2 text-[9px] text-qm-muted">
            <button className="rounded-md border border-[#eeeeee] px-2.5 py-1" disabled type="button">← Previous</button>
            <nav className="flex items-center gap-1" aria-label="Product customer pages">
              <button className="h-6 min-w-6 rounded-md bg-[#fff0f0] px-1 font-semibold text-qm-brand" aria-current="page" type="button">1</button>
              <button className="h-6 min-w-6 rounded-md px-1" disabled type="button">2</button>
              <button className="h-6 min-w-6 rounded-md px-1" disabled type="button">3</button>
              <span className="px-1">…</span>
              <button className="h-6 min-w-6 rounded-md px-1" disabled type="button">8</button>
              <button className="h-6 min-w-6 rounded-md px-1" disabled type="button">9</button>
              <button className="h-6 min-w-6 rounded-md px-1" disabled type="button">10</button>
            </nav>
            <button className="rounded-md border border-[#eeeeee] px-2.5 py-1" disabled type="button">Next →</button>
          </div>
        </div>
      ) : null}

      {activeTab === 'SMS Notifications' ? (
        <div className="overflow-hidden rounded-xl border border-[#eeeeee]">
          <Table className="text-[9px]">
            <TableHeader><TableRow className="border-[#f1f1f1] hover:bg-transparent">
              <TableHead className="px-3 py-2 text-[9px] text-qm-muted">Category</TableHead>
              <TableHead className="py-2 text-center text-[9px] text-qm-muted">Subscribers</TableHead>
              <TableHead className="px-4 py-2 text-right text-[9px] text-qm-muted"> </TableHead>
            </TableRow></TableHeader>
            <TableBody>{productNotificationsFixture.map((notification, index) => (
              <TableRow className="border-[#f1f1f1] hover:bg-[#fcfcfc]" key={notification.category}>
                <TableCell className="px-3 py-3 font-medium text-qm-ink">{notification.category}</TableCell>
                <TableCell className="py-3 text-center text-qm-ink">{notification.subscribers}</TableCell>
                <TableCell className="px-4 py-3 text-right">
                  <button
                    className={`relative inline-flex h-3.5 w-6 items-center rounded-full transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-qm-brand/40 ${notificationStates[index] ? 'bg-qm-brand' : 'bg-[#eeeeee]'}`}
                    type="button"
                    role="switch"
                    aria-checked={notificationStates[index]}
                    aria-label={`${notification.category} notifications`}
                    onClick={() => setNotificationStates((states) => states.map((enabled, itemIndex) => itemIndex === index ? !enabled : enabled))}
                  >
                    <span className={`h-2.5 w-2.5 rounded-full bg-white transition-transform ${notificationStates[index] ? 'translate-x-3' : 'translate-x-0.5'}`} />
                  </button>
                </TableCell>
              </TableRow>
            ))}</TableBody>
          </Table>
        </div>
      ) : null}
    </section>
  )
}

export default ProductsView
