// ─────────────────────────────────────────────
// Dashboard metrics — /api/dashboard
// ─────────────────────────────────────────────

export type PendingAuthorisationCount = {
  pendingCustomers: number
  pendingWithdrawals: number
  total: number
}

export type ActiveBranchesCount = {
  activeBranches: number
}

export type CustomerTypeSplit = {
  personal: number
  business: number
  total: number
}

export type AccountsOpenedCount = {
  accountsOpened: number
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
  autoDebit: number
  queensStash: number
  queensLock: number
  myKolo: number
  smsNotifications: number
}

export type AutoDebitSummary = {
  total: number
  active: number
  inactive: number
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

export type PendingApprovalRecord = {
  id?: number | string
  depositRequestId?: string
  reference?: string
  referenceNumber?: string
  transactionReference?: string
  customerId?: number | string
  customerName?: string
  fullName?: string
  firstName?: string
  lastName?: string
  accountNumber?: string
  amount?: number
  narration?: string
  description?: string
  initiatedBy?: string
  initiator?: string
  initiatedAt?: string
  approvedBy?: string
  approvedAt?: string
  status?: string
  level1ApprovalStatus?: string
  level2ApprovalStatus?: string
}

export type PendingApprovalResult = PendingApprovalRecord[] | number

export type DepositWithdrawalTransaction = {
  reference: string
  customerName: string
  type: 'deposit' | 'withdrawal'
  amount: number
  initiator: string
  date: string
  status: 'pending' | 'approved' | 'rejected'
}
