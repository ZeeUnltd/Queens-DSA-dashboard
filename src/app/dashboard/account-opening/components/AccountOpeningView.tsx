import { AlertCircle, BriefcaseBusiness, Check, Eye, Plus, UserRound, Users, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import backdropScenery from '../../../../assets/backdrop-scenery.png'
import {
  accountOpeningApprovedApplicationsFixture,
  accountOpeningSummaryFixture,
} from '../../../../fixtures/admin'
import type { AccountOpeningApplication } from '../../../../types/admin'

type ApplicationTab = 'pending' | 'approved'

function ApplicationStatus({ status }: { status: AccountOpeningApplication['status'] }) {
  const isApproved = status === 'approved'
  return (
    <Badge className={`border-0 text-[9px] font-medium capitalize ${isApproved ? 'bg-[#e5f9ef] text-[#15b75c]' : 'bg-[#fff0f0] text-qm-brand'}`}>
      {status}
    </Badge>
  )
}

type MetricCardProps = {
  title: string
  value: number
  icon: typeof Users
  isFeatured?: boolean
}

function MetricCard({ title, value, icon: Icon, isFeatured }: MetricCardProps) {
  return (
    <article
      className={`min-h-[72px] rounded-xl border p-3 ${isFeatured ? 'border-qm-brand bg-qm-brand text-white' : 'border-[#eeeeee] bg-white text-qm-ink'}`}
      style={
        isFeatured
          ? {
              backgroundImage: `linear-gradient(color-mix(in srgb, var(--qm-brand) 90%, transparent), color-mix(in srgb, var(--qm-brand) 90%, transparent)), url(${backdropScenery})`,
              backgroundSize: '100px',
            }
          : undefined
      }
    >
      <div className={`flex items-center gap-2 text-[10px] ${isFeatured ? 'text-white' : 'text-qm-muted'}`}>
        <Icon className={`h-3.5 w-3.5 ${isFeatured ? 'text-white' : 'text-qm-brand'}`} aria-hidden="true" />
        <h2>{title}</h2>
      </div>
      <strong className="mt-2 block text-xl font-bold">{value.toLocaleString('en-NG')}</strong>
    </article>
  )
}

function AccountOpeningView() {
  const [activeTab, setActiveTab] = useState<ApplicationTab>('approved')
  const [showNewAccountNotice, setShowNewAccountNotice] = useState(false)
  const [selectedApplication, setSelectedApplication] = useState<AccountOpeningApplication | null>(null)
  const detailsCloseButtonRef = useRef<HTMLButtonElement>(null)
  const applications = accountOpeningApprovedApplicationsFixture
  const summary = {
    personal: accountOpeningSummaryFixture.personalApplications,
    business: accountOpeningSummaryFixture.businessApplications,
    pending: accountOpeningSummaryFixture.pendingAuthorisation,
    rejected: accountOpeningSummaryFixture.rejectedApplications,
  }

  useEffect(() => {
    if (!selectedApplication) return undefined

    detailsCloseButtonRef.current?.focus()
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSelectedApplication(null)
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [selectedApplication])

  return (
    <section className="space-y-4">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-[-0.03em] text-qm-ink">Account Opening</h1>
          <p className="mt-1 text-xs text-qm-muted">Every new account is submitted by an Initiator and reviewed by an Authoriser before it goes live.</p>
        </div>
        <Button
          className="h-9 self-start rounded-full bg-qm-brand px-4 text-[10px] hover:bg-qm-brand-hover sm:self-auto"
          type="button"
          onClick={() => setShowNewAccountNotice(true)}
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          New Account
        </Button>
      </header>

      <div className="flex items-start gap-2 rounded-lg bg-[#fafafa] px-3 py-2.5 text-[10px] text-qm-muted">
        <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-qm-brand" aria-hidden="true" />
        <p>You’re viewing as an Initiator. Submit new applications below; an Authoriser must approve them before the account is opened.</p>
      </div>

      <p className="text-[9px] text-qm-muted" role="status">Sample preview data. Live data is disconnected.</p>

      <div className="grid gap-2.5 sm:grid-cols-2 md:grid-cols-4">
        <MetricCard title="Personal Applications" value={summary.personal} icon={UserRound} isFeatured />
        <MetricCard title="Business Applications" value={summary.business} icon={BriefcaseBusiness} />
        <MetricCard title="Pending Authorisation" value={summary.pending} icon={AlertCircle} />
        <MetricCard title="Rejected" value={summary.rejected} icon={Users} />
      </div>

      <div className="flex gap-5 border-b border-[#eeeeee]" role="tablist" aria-label="Account applications">
        {(['pending', 'approved'] as ApplicationTab[]).map((tab) => (
          <button
            key={tab}
            className={`border-b-2 px-1 pb-2 text-[10px] font-medium ${activeTab === tab ? 'border-qm-brand text-qm-brand' : 'border-transparent text-qm-muted hover:text-qm-ink'}`}
            type="button"
            role="tab"
            aria-selected={activeTab === tab}
            onClick={() => setActiveTab(tab)}
          >
            {tab === 'pending' ? 'Pending Authorisation' : 'Approved Applications'}
          </button>
        ))}
      </div>

      {activeTab === 'pending' ? (
        <p className="rounded-lg border border-[#eeeeee] bg-white p-4 text-xs text-qm-muted" role="status">
          A pending account application list is not available from the current API.
        </p>
      ) : (
        <div className="overflow-hidden rounded-xl border border-[#eeeeee]">
            <Table className="min-w-[600px] text-[9px]">
              <TableHeader>
                <TableRow className="border-[#f1f1f1] hover:bg-transparent">
                  <TableHead className="px-3 py-2 text-[9px] text-qm-muted">Customer</TableHead>
                  <TableHead className="py-2 text-[9px] text-qm-muted">Account Type</TableHead>
                  <TableHead className="py-2 text-[9px] text-qm-muted">Product</TableHead>
                  <TableHead className="py-2 text-[9px] text-qm-muted">Initiator</TableHead>
                  <TableHead className="py-2 text-[9px] text-qm-muted">Date</TableHead>
                  <TableHead className="py-2 text-[9px] text-qm-muted">Status</TableHead>
                  <TableHead className="px-3 py-2 text-[9px] text-qm-muted" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {applications.map((application, index) => (
                  <TableRow key={`${application.customerId}-${index}`} className="border-[#f1f1f1] hover:bg-[#fcfcfc]">
                    <TableCell className="px-3 py-2">
                      <span className="flex items-center gap-2">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#fff6f6] text-[9px] font-bold text-qm-brand">
                          {application.fullName.slice(0, 2).toUpperCase()}
                        </span>
                        <span>
                          <strong className="block text-[10px] text-qm-ink">{application.fullName}</strong>
                          <span className="block text-[8px] text-qm-muted">{application.customerId}</span>
                        </span>
                      </span>
                    </TableCell>
                    <TableCell className="py-2">
                      <Badge className={`border-0 text-[8px] font-medium ${application.customerType === 'corporate' ? 'bg-[#fff0f0] text-qm-brand' : 'bg-[#edf3ff] text-[#3b6fdc]'}`}>
                        {application.customerType === 'corporate' ? 'Business' : 'Personal'}
                      </Badge>
                    </TableCell>
                    <TableCell className="py-2">{application.products}</TableCell>
                    <TableCell className="py-2">{application.initiator}</TableCell>
                    <TableCell className="whitespace-nowrap py-2">{application.date}</TableCell>
                    <TableCell className="py-2"><ApplicationStatus status={application.status} /></TableCell>
                    <TableCell className="px-3 py-2 text-right">
                      <button
                        className="whitespace-nowrap font-medium text-qm-brand hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-qm-brand/30"
                        type="button"
                        onClick={() => setSelectedApplication(application)}
                      >
                        View Details
                      </button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <div className="flex items-center justify-between border-t border-[#f1f1f1] px-3 py-2 text-[9px] text-qm-muted">
              <button className="rounded-md border border-[#eeeeee] px-2.5 py-1" type="button" disabled>
                ← Previous
              </button>
              <nav className="flex items-center gap-1" aria-label="Application pages">
                <button className="h-6 min-w-6 rounded-md bg-[#fff0f0] px-1 font-semibold text-qm-brand" type="button" aria-current="page">1</button>
                <button className="h-6 min-w-6 rounded-md px-1" type="button" disabled>2</button>
                <button className="h-6 min-w-6 rounded-md px-1" type="button" disabled>3</button>
                <span className="px-1">…</span>
                <button className="h-6 min-w-6 rounded-md px-1" type="button" disabled>8</button>
                <button className="h-6 min-w-6 rounded-md px-1" type="button" disabled>9</button>
                <button className="h-6 min-w-6 rounded-md px-1" type="button" disabled>10</button>
              </nav>
              <button className="rounded-md border border-[#eeeeee] px-2.5 py-1" type="button" disabled>
                Next →
              </button>
            </div>
        </div>
      )}

      {showNewAccountNotice ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4" role="presentation" onClick={() => setShowNewAccountNotice(false)}>
          <section
            className="w-full max-w-sm rounded-xl bg-white p-5 shadow-xl"
            role="dialog"
            aria-modal="true"
            aria-labelledby="account-opening-dialog-title"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 className="text-base font-semibold text-qm-ink" id="account-opening-dialog-title">Application details</h2>
            <p className="mt-2 text-sm text-qm-muted">Account applications are currently available in read-only preview mode.</p>
            <div className="mt-5 flex justify-end">
              <Button className="rounded-full bg-qm-brand px-5 text-xs hover:bg-qm-brand-hover" type="button" onClick={() => setShowNewAccountNotice(false)}>
                Close
              </Button>
            </div>
          </section>
        </div>
      ) : null}

      {selectedApplication ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelectedApplication(null)
          }}
        >
          <section
            className="max-h-[calc(100dvh-2rem)] w-full max-w-[580px] overflow-y-auto rounded-[24px] bg-white p-6 shadow-2xl sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-labelledby="account-application-details-title"
          >
            <header className="flex items-center justify-between gap-4">
              <h2 className="text-xl font-semibold text-qm-ink" id="account-application-details-title">
                {selectedApplication.fullName}
              </h2>
              <button
                ref={detailsCloseButtonRef}
                className="flex h-6 w-6 items-center justify-center rounded-full border border-qm-ink text-qm-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-qm-brand/30"
                type="button"
                aria-label="Close application details"
                onClick={() => setSelectedApplication(null)}
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </header>

            <dl className="mt-7 rounded-2xl bg-[#f7f7f7] px-4 py-2 text-sm">
              <div className="flex min-h-[62px] items-center justify-between gap-4">
                <dt className="text-qm-muted">Reference</dt>
                <dd className="text-right font-medium text-qm-ink">{selectedApplication.reference}</dd>
              </div>
              <div className="flex min-h-[62px] items-center justify-between gap-4">
                <dt className="text-qm-muted">Accounts type</dt>
                <dd className="text-right font-medium text-qm-ink">
                  {selectedApplication.customerType === 'corporate' ? 'Business' : 'Personal'}
                </dd>
              </div>
              <div className="flex min-h-[62px] items-center justify-between gap-4">
                <dt className="text-qm-muted">Product</dt>
                <dd className="text-right font-medium text-qm-ink">{selectedApplication.products}</dd>
              </div>
              <div className="flex min-h-[62px] items-center justify-between gap-4">
                <dt className="text-qm-muted">Initiator</dt>
                <dd className="text-right font-medium text-qm-ink">{selectedApplication.initiator}</dd>
              </div>
              <div className="flex min-h-[62px] items-center justify-between gap-4">
                <dt className="text-qm-muted">BVN</dt>
                <dd className="text-right font-medium text-qm-ink">{selectedApplication.bvn ?? '—'}</dd>
              </div>
              <div className="flex min-h-[62px] items-center justify-between gap-4">
                <dt className="text-qm-muted">NIN</dt>
                <dd className="text-right font-medium text-qm-ink">{selectedApplication.nin ?? '—'}</dd>
              </div>
              <div className="flex min-h-[62px] items-center justify-between gap-4">
                <dt className="text-qm-muted">Status</dt>
                <dd>
                  <ApplicationStatus status={selectedApplication.status} />
                </dd>
              </div>
            </dl>

            <h3 className="mt-7 text-sm font-medium text-qm-ink">Documents Submitted</h3>
            <ul className="mt-4 rounded-2xl bg-[#f7f7f7] px-4 py-2">
              {selectedApplication.documents?.length ? (
                selectedApplication.documents.map((document) => (
                  <li className="flex min-h-[58px] items-center gap-2 text-sm" key={document.fileName}>
                    <Check className="h-4 w-4 shrink-0 text-[#12b76a]" aria-hidden="true" />
                    <span className="shrink-0 text-qm-muted">{document.name}</span>
                    <span className="min-w-0 flex-1 truncate text-right font-medium text-qm-ink" title={document.fileName}>
                      {document.fileName}
                    </span>
                    <Eye className="h-4 w-4 shrink-0 text-qm-brand" aria-hidden="true" />
                  </li>
                ))
              ) : (
                <li className="text-sm text-qm-muted">No documents submitted.</li>
              )}
            </ul>

            <button
              className="mt-8 w-full py-1 text-sm font-medium text-qm-brand hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-qm-brand/30"
              type="button"
              onClick={() => setSelectedApplication(null)}
            >
              Close
            </button>
          </section>
        </div>
      ) : null}
    </section>
  )
}

export default AccountOpeningView
