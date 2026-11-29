/**
 * Mock data fixtures for new admin endpoints.
 * Replace each function/constant with real API calls once the backend is live.
 */

import type {
  AccountsOpenedCount,
  AccountOpeningApplication,
  ActiveBranchesCount,
  AutoDebitRecord,
  BranchPerformanceRow,
  BranchSummaryRow,
  CustomerRegistration,
  DepositRequest,
  DepositWithdrawalTransaction,
  PendingAuthorisationCount,
  CustomerTypeSplit,
  ProductStatsSummary,
} from '../types/admin'

// ─── Dashboard metrics ────────────────────────────────────────────────────────

export const pendingAuthorisationCountFixture: PendingAuthorisationCount = { count: 14 }

export const activeBranchesCountFixture: ActiveBranchesCount = { count: 23 }

export const customerTypeSplitFixture: CustomerTypeSplit = {
  individual: 4812,
  corporate: 376,
  total: 5188,
}

export const accountsOpenedCountFixture: AccountsOpenedCount = {
  count: 528,
  period: 'This Month',
}

export const accountOpeningSummaryFixture = {
  personalApplications: 742,
  businessApplications: 462,
  pendingAuthorisation: 4,
  rejectedApplications: 14,
}

export const accountOpeningApprovedApplicationsFixture: AccountOpeningApplication[] = [
  { reference: 'QM-KGSK-021', customerId: 'QM-KGSK-021', fullName: 'Chioma Eze', customerType: 'individual', products: 'Easy Savings, Queens Stash', initiator: 'Ngozi Kenneth', date: '22 Jul 2026', status: 'approved', bvn: '22178901234', nin: '99044556677', documents: [{ name: 'Valid ID', fileName: 'ninslip12_2024_9202dd_829.jpg' }, { name: 'Proof of Address', fileName: 'transreceipt_0526_90d5e_829.pdf' }] },
  { reference: 'QM-KGSK-027', customerId: 'QM-KGSK-021', fullName: 'Tunde Bakare', customerType: 'corporate', products: 'All', initiator: 'Rukayat Lawal', date: '22 Jul 2026', status: 'approved' },
  { reference: 'QM-KGSK-027', customerId: 'QM-KGSK-021', fullName: 'Fatima Aliyu', customerType: 'individual', products: 'Easy Savings', initiator: 'Praise Alphonso', date: '22 Jul 2026', status: 'approved' },
  { reference: 'QM-KGSK-027', customerId: 'QM-KGSK-021', fullName: 'Zenith Ltd.', customerType: 'individual', products: 'Easy Savings, QueensLock', initiator: 'Rukayat Lawal', date: '22 Jul 2026', status: 'rejected' },
  { reference: 'QM-KGSK-027', customerId: 'QM-KGSK-021', fullName: 'Maya Peters', customerType: 'individual', products: 'Easy Savings, QueensLock', initiator: 'Rukayat Lawal', date: '22 Jul 2026', status: 'approved' },
  { reference: 'QM-KGSK-027', customerId: 'QM-KGSK-021', fullName: 'Deola Bello', customerType: 'corporate', products: 'Easy Savings, QueensLock', initiator: 'Rukayat Lawal', date: '22 Jul 2026', status: 'rejected' },
  { reference: 'QM-KGSK-027', customerId: 'QM-KGSK-021', fullName: 'Samuel Nguyen', customerType: 'individual', products: 'Easy Savings, Queens Stash', initiator: 'Rukayat Lawal', date: '22 Jul 2026', status: 'approved' },
  { reference: 'QM-KGSK-027', customerId: 'QM-KGSK-021', fullName: 'Esther Sule', customerType: 'individual', products: 'Easy Savings, QueensLock', initiator: 'Rukayat Lawal', date: '22 Jul 2026', status: 'approved' },
]

export const depositWithdrawalTransactionsFixture: DepositWithdrawalTransaction[] = [
  { reference: 'TRXN-KYSK-027', customerName: 'Kunle Bamidele', type: 'deposit', amount: 629500, initiator: 'Ngozi Kenneth', date: '22 Jul 2026', status: 'pending' },
  { reference: 'TRXN-KYSK-027', customerName: 'Zenith Traders Ltd.', type: 'withdrawal', amount: 517000, initiator: 'Rukayat Lawal', date: '22 Jul 2026', status: 'pending' },
  { reference: 'TRXN-KYSK-027', customerName: 'Bashir Kone', type: 'withdrawal', amount: 1900000, initiator: 'Praise Alphonso', date: '22 Jul 2026', status: 'pending' },
  { reference: 'TRXN-KYSK-027', customerName: 'Farida Mohammed', type: 'deposit', amount: 590000, initiator: 'Rukayat Lawal', date: '22 Jul 2026', status: 'pending' },
  { reference: 'TRXN-KYSK-027', customerName: 'Farida Mohammed', type: 'withdrawal', amount: 800000, initiator: 'Rukayat Lawal', date: '22 Jul 2026', status: 'pending' },
]

// ─── Customers ────────────────────────────────────────────────────────────────

export const approvedRegistrationsFixture: CustomerRegistration[] = [
  {
    customerId: 'CUS-001',
    fullName: 'Chioma Eze',
    email: 'chioma.eze@example.com',
    phoneNumber: '08012345678',
    customerType: 'individual',
    registrationDate: '2026-11-01T10:30:00',
    status: 'approved',
    branch: 'Victoria Island',
    referralCode: 'QM-2038G8J',
  },
  {
    customerId: 'CUS-002',
    fullName: 'Tunde Bakare',
    email: 'tunde.bakare@example.com',
    phoneNumber: '07098765432',
    customerType: 'individual',
    registrationDate: '2026-11-02T09:15:00',
    status: 'approved',
    branch: 'Ikeja',
    referralCode: 'QM-2038G8J',
  },
  {
    customerId: 'CUS-003',
    fullName: 'Sunrise Logistics Ltd',
    email: 'info@sunriselogistics.com',
    phoneNumber: '08034567890',
    customerType: 'corporate',
    registrationDate: '2026-11-03T14:00:00',
    status: 'approved',
    branch: 'Lekki',
  },
  {
    customerId: 'CUS-004',
    fullName: 'Fatima Aliyu',
    email: 'fatima.aliyu@example.com',
    phoneNumber: '08056789012',
    customerType: 'individual',
    registrationDate: '2026-11-05T11:45:00',
    status: 'approved',
    branch: 'Abuja Central',
    referralCode: 'QM-9074A2K',
  },
  {
    customerId: 'CUS-005',
    fullName: 'Yemi Adesanya',
    email: 'yemi.adesanya@example.com',
    phoneNumber: '09011223344',
    customerType: 'individual',
    registrationDate: '2026-11-06T16:20:00',
    status: 'approved',
    branch: 'Surulere',
    referralCode: 'QM-2038G8J',
  },
]

export const rejectedRegistrationsFixture: CustomerRegistration[] = [
  {
    customerId: 'CUS-R01',
    fullName: 'Obinna Ekezie',
    email: 'obinna.ekezie@example.com',
    phoneNumber: '08077889900',
    customerType: 'individual',
    registrationDate: '2026-11-04T13:00:00',
    status: 'rejected',
    branch: 'Aba',
  },
  {
    customerId: 'CUS-R02',
    fullName: 'Peak Ventures Ltd',
    email: 'admin@peakventures.com',
    phoneNumber: '08066554433',
    customerType: 'corporate',
    registrationDate: '2026-11-07T10:00:00',
    status: 'rejected',
    branch: 'Port Harcourt',
  },
]

// ─── Branches ─────────────────────────────────────────────────────────────────

export const branchPerformanceFixture: BranchPerformanceRow[] = [
  { branchId: 'BR-01', branchName: 'Victoria Island', location: 'Lagos', accountsOpened: 212, totalDeposits: 45000000, totalWithdrawals: 18000000, activeCustomers: 1050, dsa: 12, period: 'This Month' },
  { branchId: 'BR-02', branchName: 'Ikeja',           location: 'Lagos', accountsOpened: 148, totalDeposits: 32000000, totalWithdrawals: 12000000, activeCustomers: 740,  dsa: 9,  period: 'This Month' },
  { branchId: 'BR-03', branchName: 'Lekki',           location: 'Lagos', accountsOpened: 97,  totalDeposits: 21000000, totalWithdrawals: 9000000,  activeCustomers: 480,  dsa: 7,  period: 'This Month' },
  { branchId: 'BR-04', branchName: 'Abuja Central',   location: 'FCT',   accountsOpened: 183, totalDeposits: 38000000, totalWithdrawals: 15000000, activeCustomers: 920,  dsa: 11, period: 'This Month' },
  { branchId: 'BR-05', branchName: 'Surulere',        location: 'Lagos', accountsOpened: 76,  totalDeposits: 14000000, totalWithdrawals: 6500000,  activeCustomers: 380,  dsa: 6,  period: 'This Month' },
  { branchId: 'BR-06', branchName: 'Port Harcourt',   location: 'Rivers',accountsOpened: 134, totalDeposits: 28000000, totalWithdrawals: 11000000, activeCustomers: 670,  dsa: 8,  period: 'This Month' },
]

export const branchSummaryFixture: BranchSummaryRow[] = [
  { branchId: 'BR-01', branchName: 'Victoria Island', location: 'Lagos',  status: 'active',   manager: 'Adaeze Okonkwo',  totalCustomers: 1050, totalBalance: 165000000 },
  { branchId: 'BR-02', branchName: 'Ikeja',           location: 'Lagos',  status: 'active',   manager: 'Emeka Chukwu',    totalCustomers: 740,  totalBalance: 112000000 },
  { branchId: 'BR-03', branchName: 'Lekki',           location: 'Lagos',  status: 'active',   manager: 'Ngozi Obi',       totalCustomers: 480,  totalBalance: 73000000  },
  { branchId: 'BR-04', branchName: 'Abuja Central',   location: 'FCT',    status: 'active',   manager: 'Musa Ibrahim',    totalCustomers: 920,  totalBalance: 141000000 },
  { branchId: 'BR-05', branchName: 'Surulere',        location: 'Lagos',  status: 'active',   manager: 'Taiwo Adeleke',   totalCustomers: 380,  totalBalance: 56000000  },
  { branchId: 'BR-06', branchName: 'Port Harcourt',   location: 'Rivers', status: 'active',   manager: 'Chidi Nwachukwu', totalCustomers: 670,  totalBalance: 98000000  },
  { branchId: 'BR-07', branchName: 'Aba',             location: 'Abia',   status: 'inactive', manager: undefined,         totalCustomers: 0,    totalBalance: 0         },
]

// ─── Product Stats ────────────────────────────────────────────────────────────

export const productStatsSummaryFixture: ProductStatsSummary[] = [
  { productName: 'Easy Savings',  totalAccounts: 2140, totalBalance: 3852000, totalDeposits: 7200000, totalWithdrawals: 3348000, activeCustomers: 1980 },
  { productName: 'Queens Stash',  totalAccounts: 870,  totalBalance: 2000000, totalDeposits: 4100000, totalWithdrawals: 2100000, activeCustomers: 820  },
  { productName: 'Queens Lock',   totalAccounts: 630,  totalBalance: 2703000, totalDeposits: 3900000, totalWithdrawals: 1197000, activeCustomers: 598  },
  { productName: 'My Kolo',       totalAccounts: 410,  totalBalance: 497050,  totalDeposits: 820000,  totalWithdrawals: 322950,  activeCustomers: 390  },
]

export const autoDebitRecordsFixture: AutoDebitRecord[] = [
  { mandateId: 'MD-001', customerId: 'CUS-001', customerName: 'Chioma Eze',          accountNumber: '0012345678', amount: 5000,  frequency: 'Monthly', nextDebitDate: '2026-12-01', status: 'active',    productName: 'My Kolo'       },
  { mandateId: 'MD-002', customerId: 'CUS-002', customerName: 'Tunde Bakare',         accountNumber: '0023456789', amount: 10000, frequency: 'Monthly', nextDebitDate: '2026-12-05', status: 'active',    productName: 'Queens Stash'  },
  { mandateId: 'MD-003', customerId: 'CUS-004', customerName: 'Fatima Aliyu',         accountNumber: '0034567890', amount: 2500,  frequency: 'Weekly',  nextDebitDate: '2026-11-30', status: 'active',    productName: 'Easy Savings'  },
  { mandateId: 'MD-004', customerId: 'CUS-005', customerName: 'Yemi Adesanya',        accountNumber: '0045678901', amount: 20000, frequency: 'Monthly', nextDebitDate: '2026-12-10', status: 'paused',    productName: 'Queens Lock'   },
  { mandateId: 'MD-005', customerId: 'CUS-003', customerName: 'Sunrise Logistics Ltd', accountNumber: '0056789012', amount: 50000, frequency: 'Monthly', nextDebitDate: '2026-12-15', status: 'cancelled', productName: 'Queens Stash'  },
]

// ─── Field Agents — Deposit Requests ─────────────────────────────────────────

export const pendingDepositRequestsFixture: DepositRequest[] = [
  {
    depositRequestId: 'DEP-P-001',
    customerId: 'CUS-001',
    customerName: 'Chioma Eze',
    accountNumber: '0012345678',
    amount: 15000,
    narration: 'Cash deposit at branch',
    status: 'pending',
    initiatedBy: 'Murtala Salami',
    initiatedAt: '2026-11-26T08:00:00',
  },
  {
    depositRequestId: 'DEP-P-002',
    customerId: 'CUS-004',
    customerName: 'Fatima Aliyu',
    accountNumber: '0034567890',
    amount: 32000,
    narration: 'Monthly savings top-up',
    status: 'pending',
    initiatedBy: 'Amina Abubakar',
    initiatedAt: '2026-11-26T08:45:00',
  },
  {
    depositRequestId: 'DEP-P-003',
    customerId: 'CUS-002',
    customerName: 'Tunde Bakare',
    accountNumber: '0023456789',
    amount: 50000,
    narration: 'Business deposit',
    status: 'pending',
    initiatedBy: 'Bashir Kone',
    initiatedAt: '2026-11-26T09:00:00',
  },
]

export const approvedDepositRequestsFixture: DepositRequest[] = [
  {
    depositRequestId: 'DEP-A-001',
    customerId: 'CUS-005',
    customerName: 'Yemi Adesanya',
    accountNumber: '0045678901',
    amount: 25000,
    narration: 'Cash deposit',
    status: 'approved',
    initiatedBy: 'Chioma Leke',
    initiatedAt: '2026-11-25T10:00:00',
    approvedBy: 'Adaeze Okonkwo',
    approvedAt: '2026-11-25T10:30:00',
  },
  {
    depositRequestId: 'DEP-A-002',
    customerId: 'CUS-001',
    customerName: 'Chioma Eze',
    accountNumber: '0012345678',
    amount: 8000,
    narration: 'Weekly savings',
    status: 'approved',
    initiatedBy: 'David Juma',
    initiatedAt: '2026-11-25T11:00:00',
    approvedBy: 'Adaeze Okonkwo',
    approvedAt: '2026-11-25T11:20:00',
  },
]
