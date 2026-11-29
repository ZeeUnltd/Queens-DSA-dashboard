// ─────────────────────────────────────────────
// Dashboard metrics — /api/dashboard
// ─────────────────────────────────────────────

export type PendingAuthorisationCount = {
  count: number
}

export type ActiveBranchesCount = {
  count: number
}

export type CustomerTypeSplit = {
  individual: number
  corporate: number
  total: number
}

export type AccountsOpenedCount = {
  count: number
  period?: string
}

// ─────────────────────────────────────────────
// Customers — /api/customers
// ─────────────────────────────────────────────

export type CustomerRegistration = {
  customerId: string
  fullName: string
  email: string
  phoneNumber: string
  customerType: 'individual' | 'corporate' | string
  registrationDate: string
  status: 'approved' | 'rejected' | 'pending' | string
  accountStatus?: string
  accountNumber?: string
  tier?: string | number
  products?: string | string[]
  amount?: number
  initiator?: string
  branch?: string
  referralCode?: string
}

export type AccountOpeningApplication = {
  reference: string
  customerId: string
  fullName: string
  customerType: 'individual' | 'corporate'
  products: string
  initiator: string
  date: string
  status: 'approved' | 'rejected' | 'pending'
  bvn?: string
  nin?: string
  documents?: { name: string; fileName: string }[]
}

export type CustomerActionResponse = {
  success: boolean
  message: string
}

export type LienRequest = {
  amount: number
  reason: string
}

// ─────────────────────────────────────────────
// Branch performance — /api/Branches
// ─────────────────────────────────────────────

export type BranchPerformanceRow = {
  branchId: string
  branchName: string
  location: string
  accountsOpened: number
  totalDeposits: number
  totalWithdrawals: number
  activeCustomers: number
  dsa: number
  period?: string
}

export type BranchSummaryRow = {
  branchId: string
  branchName: string
  location: string
  status: 'active' | 'inactive' | string
  manager?: string
  totalCustomers: number
  totalBalance: number
}

// ─────────────────────────────────────────────
// Product stats — /api/ProductStats
// ─────────────────────────────────────────────

export type ProductStatsSummary = {
  productName: string
  totalAccounts: number
  totalBalance: number
  totalDeposits: number
  totalWithdrawals: number
  activeCustomers: number
}

export type AutoDebitRecord = {
  mandateId: string
  customerId: string
  customerName: string
  accountNumber: string
  amount: number
  frequency: string
  nextDebitDate: string
  status: 'active' | 'paused' | 'cancelled' | string
  productName: string
}

// ─────────────────────────────────────────────
// Field Agents (Deposit maker-checker) — /api/FieldAgents
// ─────────────────────────────────────────────

export type InitiateDepositRequest = {
  customerId: string
  accountNumber: string
  amount: number
  narration?: string
}

export type InitiateDepositResponse = {
  depositRequestId: string
  status: string
  message: string
}

export type ApproveDepositRequest = {
  depositRequestId: string
  comment?: string
}

export type RejectDepositRequest = {
  depositRequestId: string
  reason: string
}

export type DepositRequest = {
  depositRequestId: string
  customerId: string
  customerName: string
  accountNumber: string
  amount: number
  narration?: string
  status: 'pending' | 'approved' | 'rejected' | string
  initiatedBy: string
  initiatedAt: string
  approvedBy?: string
  approvedAt?: string
  rejectedBy?: string
  rejectedAt?: string
  rejectionReason?: string
}

export type DepositWithdrawalTransaction = {
  reference: string
  customerName: string
  type: 'deposit' | 'withdrawal'
  amount: number
  initiator: string
  date: string
  status: 'pending' | 'approved' | 'rejected'
}
