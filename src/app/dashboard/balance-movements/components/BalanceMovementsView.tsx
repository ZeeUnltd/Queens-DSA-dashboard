import { AlertCircle, Plus, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { depositWithdrawalTransactionsFixture } from '../../../../fixtures/admin'
import type { DepositWithdrawalTransaction } from '../../../../types/admin'

type TransactionTab = 'pending' | 'approved'

function formatAmount(amount: number) {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)
}

function TransactionTypeBadge({ type }: { type: DepositWithdrawalTransaction['type'] }) {
  const isDeposit = type === 'deposit'
  return (
    <Badge className={`border-0 text-[9px] font-medium capitalize ${isDeposit ? 'bg-[#eaf8f0] text-[#15a85a]' : 'bg-[#eaf3ff] text-[#3774d7]'}`}>
      {type}
    </Badge>
  )
}

function BalanceMovementsView() {
  const [activeTab, setActiveTab] = useState<TransactionTab>('pending')
  const [isNewTransactionOpen, setIsNewTransactionOpen] = useState(false)
  const closeButtonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!isNewTransactionOpen) return undefined

    closeButtonRef.current?.focus()
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsNewTransactionOpen(false)
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isNewTransactionOpen])

  const transactions = depositWithdrawalTransactionsFixture.filter((transaction) => (
    activeTab === 'pending' ? transaction.status === 'pending' : transaction.status === 'approved'
  ))

  return (
    <section className="space-y-5">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-[22px] font-bold tracking-[-0.03em] text-qm-ink">Deposits &amp; Withdrawals</h1>
          <p className="mt-1 text-[10px] text-qm-muted">
            Transactions route through Initiator/Authoriser review before they settle.
            <span className="ml-1 text-[9px]">Sample preview data.</span>
          </p>
        </div>
        <Button
          className="h-9 self-start rounded-full bg-qm-brand px-4 text-[10px] hover:bg-qm-brand-hover sm:self-auto"
          type="button"
          onClick={() => setIsNewTransactionOpen(true)}
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          New Transaction
        </Button>
      </header>

      <div className="flex items-start gap-2 rounded-lg bg-[#f7f7f7] px-3 py-3 text-[9px] text-qm-muted">
        <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-qm-brand" aria-hidden="true" />
        <p>You’re viewing as an Initiator. Raise deposits and withdrawals below for an Authoriser to review.</p>
      </div>

      <div className="flex gap-5 border-b border-[#eeeeee]" role="tablist" aria-label="Transactions">
        {(['pending', 'approved'] as TransactionTab[]).map((tab) => (
          <button
            key={tab}
            className={`border-b-2 px-1 pb-2 text-[10px] font-medium ${activeTab === tab ? 'border-qm-brand text-qm-brand' : 'border-transparent text-qm-muted hover:text-qm-ink'}`}
            type="button"
            role="tab"
            aria-selected={activeTab === tab}
            onClick={() => setActiveTab(tab)}
          >
            {tab === 'pending' ? 'Pending Authorisation' : 'Approved Transactions'}
          </button>
        ))}
      </div>

      {activeTab === 'approved' && transactions.length === 0 ? (
        <p className="rounded-xl border border-[#eeeeee] bg-white p-5 text-center text-xs text-qm-muted" role="status">
          No approved transactions are included in this preview.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-[#eeeeee]">
          <Table className="min-w-[700px] text-[9px]">
            <TableHeader>
              <TableRow className="border-[#f1f1f1] hover:bg-transparent">
                <TableHead className="px-3 py-2 text-[9px] text-qm-muted">Reference</TableHead>
                <TableHead className="py-2 text-[9px] text-qm-muted">Customer</TableHead>
                <TableHead className="py-2 text-[9px] text-qm-muted">Type</TableHead>
                <TableHead className="py-2 text-right text-[9px] text-qm-muted">Amount</TableHead>
                <TableHead className="py-2 text-[9px] text-qm-muted">Initiator</TableHead>
                <TableHead className="py-2 text-[9px] text-qm-muted">Date</TableHead>
                <TableHead className="px-3 py-2 text-[9px] text-qm-muted">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactions.map((transaction, index) => (
                <TableRow key={`${transaction.reference}-${transaction.customerName}-${transaction.type}-${index}`} className="border-[#f1f1f1] hover:bg-[#fcfcfc]">
                  <TableCell className="whitespace-nowrap px-3 py-3 font-medium text-qm-ink">{transaction.reference}</TableCell>
                  <TableCell className="py-3">
                    <span className="flex items-center gap-2">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#fff3f1] text-[8px] font-bold text-qm-brand">
                        {transaction.customerName.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()}
                      </span>
                      <strong className="whitespace-nowrap text-[9px] font-medium text-qm-ink">{transaction.customerName}</strong>
                    </span>
                  </TableCell>
                  <TableCell className="py-3"><TransactionTypeBadge type={transaction.type} /></TableCell>
                  <TableCell className="whitespace-nowrap py-3 text-right font-medium text-qm-ink">{formatAmount(transaction.amount)}</TableCell>
                  <TableCell className="whitespace-nowrap py-3 text-qm-ink">{transaction.initiator}</TableCell>
                  <TableCell className="whitespace-nowrap py-3 text-qm-ink">{transaction.date}</TableCell>
                  <TableCell className="px-3 py-3">
                    <Badge className="border-0 bg-[#fff4e5] text-[9px] font-medium text-[#d98200]">Pending</Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {isNewTransactionOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setIsNewTransactionOpen(false)
          }}
        >
          <section
            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl"
            role="dialog"
            aria-modal="true"
            aria-labelledby="new-transaction-title"
          >
            <div className="flex items-start justify-between gap-4">
              <h2 className="text-base font-semibold text-qm-ink" id="new-transaction-title">New Transaction</h2>
              <button
                ref={closeButtonRef}
                className="rounded-full p-1 text-qm-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-qm-brand/30"
                type="button"
                aria-label="Close new transaction dialog"
                onClick={() => setIsNewTransactionOpen(false)}
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <p className="mt-3 text-sm text-qm-muted">
              Transaction submission isn’t available in this preview. No deposit or withdrawal will be created.
            </p>
            <div className="mt-5 flex justify-end">
              <Button className="rounded-full bg-qm-brand px-5 text-xs hover:bg-qm-brand-hover" type="button" onClick={() => setIsNewTransactionOpen(false)}>
                Close
              </Button>
            </div>
          </section>
        </div>
      ) : null}
    </section>
  )
}

export default BalanceMovementsView
