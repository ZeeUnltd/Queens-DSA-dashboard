import { useState, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Plus, X } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { formatCurrency } from '../../components/dashboard-formatters'
import {
  approveDeposit,
  getApprovedDepositRequests,
  getPendingDepositRequests,
  initiateDeposit,
  rejectDeposit,
} from '../../../../lib/api-client'
import type {
  ApproveDepositRequest,
  InitiateDepositRequest,
  PendingApprovalRecord,
  RejectDepositRequest,
} from '../../../../types/admin'

type Tab = 'pending' | 'approved'
type Confirmation = { kind: 'approve' | 'reject' } | null

function FieldAgentsView() {
  const queryClient = useQueryClient()
  const [activeTab, setActiveTab] = useState<Tab>('pending')
  const [initiateOpen, setInitiateOpen] = useState(false)
  const [confirmation, setConfirmation] = useState<Confirmation>(null)
  const [depositRequestId, setDepositRequestId] = useState('')
  const [customerId, setCustomerId] = useState('')
  const [accountNumber, setAccountNumber] = useState('')
  const [amount, setAmount] = useState('')
  const [narration, setNarration] = useState('')
  const [comment, setComment] = useState('')
  const [rejectionReason, setRejectionReason] = useState('')

  const pending = useQuery({
    queryKey: ['field-agents', 'pending-deposits'],
    queryFn: getPendingDepositRequests,
    enabled: activeTab === 'pending',
  })
  const approved = useQuery({
    queryKey: ['field-agents', 'approved-deposits'],
    queryFn: getApprovedDepositRequests,
    enabled: activeTab === 'approved',
  })
  const currentQuery = activeTab === 'pending' ? pending : approved
  const requestRecords = Array.isArray(currentQuery.data) ? currentQuery.data : []

  const refreshLists = async () => Promise.all([
    queryClient.invalidateQueries({ queryKey: ['field-agents', 'pending-deposits'] }),
    queryClient.invalidateQueries({ queryKey: ['field-agents', 'approved-deposits'] }),
  ])
  const initiateMutation = useMutation({
    mutationFn: (body: InitiateDepositRequest) => initiateDeposit(body),
    onSuccess: async (result) => {
      toast.success(result.message || 'Deposit request initiated')
      setInitiateOpen(false)
      setCustomerId('')
      setAccountNumber('')
      setAmount('')
      setNarration('')
      await refreshLists()
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : 'Unable to initiate deposit'),
  })
  const approveMutation = useMutation({
    mutationFn: (body: ApproveDepositRequest) => approveDeposit(body),
    onSuccess: async (result) => {
      toast.success(result.message || 'Deposit approved')
      setConfirmation(null)
      setComment('')
      await refreshLists()
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : 'Unable to approve deposit'),
  })
  const rejectMutation = useMutation({
    mutationFn: (body: RejectDepositRequest) => rejectDeposit(body),
    onSuccess: async (result) => {
      toast.success(result.message || 'Deposit rejected')
      setConfirmation(null)
      setRejectionReason('')
      await refreshLists()
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : 'Unable to reject deposit'),
  })
  const isMutating = initiateMutation.isPending || approveMutation.isPending || rejectMutation.isPending

  function submitInitiation(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    initiateMutation.mutate({
      customerId: customerId.trim(),
      accountNumber: accountNumber.trim(),
      amount: Number(amount),
      ...(narration.trim() ? { narration: narration.trim() } : {}),
    })
  }

  function confirmAction(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!confirmation || !depositRequestId.trim()) return
    if (confirmation.kind === 'approve') {
      approveMutation.mutate({
        depositRequestId: depositRequestId.trim(),
        ...(comment.trim() ? { comment: comment.trim() } : {}),
      })
    } else {
      rejectMutation.mutate({
        depositRequestId: depositRequestId.trim(),
        reason: rejectionReason.trim(),
      })
    }
  }

  return (
    <section>
      <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-[22px] font-bold tracking-[-0.03em] text-qm-ink">Field Agents — Deposits</h1>
          <p className="mt-1 text-sm text-qm-muted">Maker-checker workflow for deposit requests</p>
          <p className="mt-1 text-[10px] text-qm-muted" role="status">Live deposit request data</p>
        </div>
        <Button className="h-10 w-fit rounded-full bg-qm-brand px-5 text-xs hover:bg-qm-brand-hover" type="button" onClick={() => setInitiateOpen(true)}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Initiate Deposit
        </Button>
      </div>

      <div className="mb-6 flex w-fit gap-1 rounded-xl border border-[#eeeeee] bg-[#fafafa] p-1" role="tablist" aria-label="Deposit requests">
        {(['pending', 'approved'] as Tab[]).map((tab) => (
          <button
            key={tab}
            className={`rounded-lg px-5 py-2 text-sm font-medium capitalize transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-qm-brand/30 ${activeTab === tab ? 'bg-white text-qm-brand shadow-sm' : 'text-qm-muted hover:text-qm-ink'}`}
            type="button"
            role="tab"
            aria-selected={activeTab === tab}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto rounded-xl border border-[#eeeeee]">
        <Table className="min-w-[900px] text-xs">
          <TableHeader><TableRow className="hover:bg-transparent">
            <TableHead className="px-5 py-4 text-[10px] text-qm-muted">Customer</TableHead>
            <TableHead className="text-right text-[10px] text-qm-muted">Amount</TableHead>
            <TableHead className="text-[10px] text-qm-muted">Narration</TableHead>
            <TableHead className="text-[10px] text-qm-muted">Initiated By</TableHead>
            <TableHead className="text-[10px] text-qm-muted">{activeTab === 'pending' ? 'Date' : 'Approved By'}</TableHead>
            <TableHead className="text-[10px] text-qm-muted">{activeTab === 'pending' ? 'Status' : 'Approved At'}</TableHead>
            {activeTab === 'pending' ? <TableHead className="px-5 text-right text-[10px] text-qm-muted">Action</TableHead> : null}
          </TableRow></TableHeader>
          <TableBody>
            {currentQuery.isPending ? (
              <TableRow><TableCell className="px-5 py-12 text-center text-sm text-qm-muted" colSpan={activeTab === 'pending' ? 7 : 6}>Loading {activeTab} deposits…</TableCell></TableRow>
            ) : currentQuery.error ? (
              <TableRow><TableCell className="px-5 py-12 text-center text-sm text-qm-brand" colSpan={activeTab === 'pending' ? 7 : 6} role="alert">{currentQuery.error.message}</TableCell></TableRow>
            ) : requestRecords.length > 0 ? (
              requestRecords.map((request: PendingApprovalRecord, index) => {
                const requestId = request.depositRequestId ?? request.id
                const customerName = request.customerName ?? request.fullName ?? request.accountNumber ?? '—'
                const status = request.status ?? request.level2ApprovalStatus ?? request.level1ApprovalStatus ?? (activeTab === 'pending' ? 'Pending' : 'Approved')
                return (
                  <TableRow className="border-[#f1f1f1]" key={`${requestId ?? customerName}-${index}`}>
                    <TableCell className="px-5 py-3">{customerName}</TableCell>
                    <TableCell className="text-right">{request.amount === undefined ? '—' : formatCurrency(request.amount)}</TableCell>
                    <TableCell>{request.narration ?? request.description ?? '—'}</TableCell>
                    <TableCell>{request.initiatedBy ?? request.initiator ?? '—'}</TableCell>
                    <TableCell>{activeTab === 'pending' ? request.initiatedAt ?? '—' : request.approvedBy ?? '—'}</TableCell>
                    <TableCell>{activeTab === 'pending' ? status : request.approvedAt ?? '—'}</TableCell>
                    {activeTab === 'pending' ? (
                      <TableCell className="px-5 text-right">
                        {requestId === undefined ? '—' : (
                          <span className="flex justify-end gap-3">
                            <button className="font-semibold text-[#15b75c] hover:underline" type="button" onClick={() => { setDepositRequestId(String(requestId)); setConfirmation({ kind: 'approve' }) }}>Approve</button>
                            <button className="font-semibold text-qm-brand hover:underline" type="button" onClick={() => { setDepositRequestId(String(requestId)); setConfirmation({ kind: 'reject' }) }}>Reject</button>
                          </span>
                        )}
                      </TableCell>
                    ) : null}
                  </TableRow>
                )
              })
            ) : typeof currentQuery.data === 'number' && currentQuery.data > 0 ? (
              <TableRow>
                <TableCell className="px-5 py-12 text-center text-sm text-qm-muted" colSpan={activeTab === 'pending' ? 7 : 6}>
                  The API reports {currentQuery.data.toLocaleString('en-NG')} {activeTab} deposit requests. Individual request details are not returned by this endpoint.
                  {activeTab === 'pending' ? (
                    <span className="mt-3 flex justify-center gap-4">
                      <button className="font-semibold text-[#15b75c] hover:underline" type="button" onClick={() => { setDepositRequestId(''); setConfirmation({ kind: 'approve' }) }}>Approve by request ID</button>
                      <button className="font-semibold text-qm-brand hover:underline" type="button" onClick={() => { setDepositRequestId(''); setConfirmation({ kind: 'reject' }) }}>Reject by request ID</button>
                    </span>
                  ) : null}
                </TableCell>
              </TableRow>
            ) : !currentQuery.isPending && !currentQuery.error && (currentQuery.data === 0 || requestRecords.length === 0) ? (
              <TableRow><TableCell className="px-5 py-12 text-center text-sm text-qm-muted" colSpan={activeTab === 'pending' ? 7 : 6}>No {activeTab} deposit requests.</TableCell></TableRow>
            ) : null}
          </TableBody>
        </Table>
      </div>

      {initiateOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !isMutating) setInitiateOpen(false) }}>
          <form className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl" role="dialog" aria-modal="true" aria-labelledby="initiate-deposit-title" onSubmit={submitInitiation}>
            <div className="flex items-start justify-between gap-4">
              <h2 className="text-lg font-bold text-qm-ink" id="initiate-deposit-title">Initiate Deposit</h2>
              <button className="rounded-full p-1 text-qm-ink" type="button" aria-label="Close dialog" disabled={isMutating} onClick={() => setInitiateOpen(false)}><X className="h-4 w-4" aria-hidden="true" /></button>
            </div>
            <div className="mt-5 grid gap-4">
              <label className="grid gap-1 text-xs font-medium text-qm-ink">Customer ID<input className="h-10 rounded-md border border-[#eeeeee] px-3 font-normal" required value={customerId} onChange={(event) => setCustomerId(event.target.value)} /></label>
              <label className="grid gap-1 text-xs font-medium text-qm-ink">Account number<input className="h-10 rounded-md border border-[#eeeeee] px-3 font-normal" required value={accountNumber} onChange={(event) => setAccountNumber(event.target.value)} /></label>
              <label className="grid gap-1 text-xs font-medium text-qm-ink">Amount<input className="h-10 rounded-md border border-[#eeeeee] px-3 font-normal" type="number" min="0.01" step="0.01" required value={amount} onChange={(event) => setAmount(event.target.value)} /></label>
              <label className="grid gap-1 text-xs font-medium text-qm-ink">Narration <span className="font-normal text-qm-muted">(optional)</span><input className="h-10 rounded-md border border-[#eeeeee] px-3 font-normal" value={narration} onChange={(event) => setNarration(event.target.value)} /></label>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <Button className="rounded-full border border-[#eeeeee] bg-white px-5 text-xs text-qm-ink hover:bg-[#fafafa]" type="button" disabled={isMutating} onClick={() => setInitiateOpen(false)}>Cancel</Button>
              <Button className="rounded-full bg-qm-brand px-5 text-xs hover:bg-qm-brand-hover" type="submit" disabled={isMutating}>{initiateMutation.isPending ? 'Submitting…' : 'Submit Deposit Request'}</Button>
            </div>
          </form>
        </div>
      ) : null}

      {confirmation ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !isMutating) setConfirmation(null) }}>
          <form className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl" role="dialog" aria-modal="true" aria-labelledby="deposit-confirm-title" onSubmit={confirmAction}>
            <div className="flex items-start justify-between gap-4">
              <h2 className="text-base font-semibold text-qm-ink" id="deposit-confirm-title">{confirmation.kind === 'approve' ? 'Approve deposit request?' : 'Reject deposit request?'}</h2>
              <button className="rounded-full p-1 text-qm-ink" type="button" aria-label="Close confirmation" disabled={isMutating} onClick={() => setConfirmation(null)}><X className="h-4 w-4" aria-hidden="true" /></button>
            </div>
            <p className="mt-3 text-xs text-qm-muted">Enter the deposit request ID to continue. The list endpoint does not include request details.</p>
            <label className="mt-4 grid gap-1 text-xs font-medium text-qm-ink">Deposit request ID<input className="h-10 rounded-md border border-[#eeeeee] px-3 font-normal" required value={depositRequestId} onChange={(event) => setDepositRequestId(event.target.value)} /></label>
            {confirmation.kind === 'approve' ? (
              <label className="mt-4 grid gap-1 text-xs font-medium text-qm-ink">Comment <span className="font-normal text-qm-muted">(optional)</span><textarea className="min-h-20 rounded-md border border-[#eeeeee] p-2 font-normal" value={comment} onChange={(event) => setComment(event.target.value)} /></label>
            ) : (
              <label className="mt-4 grid gap-1 text-xs font-medium text-qm-ink">Reason for rejection<textarea className="min-h-20 rounded-md border border-[#eeeeee] p-2 font-normal" required value={rejectionReason} onChange={(event) => setRejectionReason(event.target.value)} /></label>
            )}
            <div className="mt-5 flex justify-end gap-2">
              <Button className="rounded-full border border-[#eeeeee] bg-white px-5 text-xs text-qm-ink hover:bg-[#fafafa]" type="button" disabled={isMutating} onClick={() => setConfirmation(null)}>Cancel</Button>
              <Button className="rounded-full bg-qm-brand px-5 text-xs hover:bg-qm-brand-hover" type="submit" disabled={isMutating}>
                {isMutating ? 'Saving…' : confirmation.kind === 'approve' ? 'Confirm Approval' : 'Confirm Rejection'}
              </Button>
            </div>
          </form>
        </div>
      ) : null}
    </section>
  )
}

export default FieldAgentsView
