export type BranchManagementPreviewRow = {
  branchName: string
  branchCode: string
  manager: string
  staffCount: number
  accountsOpened: 'Monthly' | 'Weekly'
  report: string
}

export const branchManagementSummaryFixture = {
  branchCount: 6,
  staffCount: 173,
  accountsOpened: 4826,
  topBranch: 'LOS-VI-01',
}

export const branchManagementRowsFixture: BranchManagementPreviewRow[] = [
  { branchName: 'Victoria Island', branchCode: 'QM-B-VI-0726', manager: 'Ngozi Kenneth', staffCount: 104, accountsOpened: 'Monthly', report: 'LOS-VI-01' },
  { branchName: 'Ikeja', branchCode: 'QM-B-IKJ-0726', manager: 'Praise Alphonso', staffCount: 68, accountsOpened: 'Weekly', report: 'LOS-IKJ-02' },
  { branchName: 'Ibadan', branchCode: 'QM-B-IBD-0826', manager: 'Rukayat Lawal', staffCount: 82, accountsOpened: 'Monthly', report: 'IBD-03' },
  { branchName: 'Abuja', branchCode: 'QM-B-ABJ-0926', manager: 'Segun Afolabi', staffCount: 47, accountsOpened: 'Weekly', report: 'ABJ-04' },
  { branchName: 'Abeokuta', branchCode: 'QM-B-ABK-0926', manager: 'Aliyu Bature', staffCount: 42, accountsOpened: 'Weekly', report: 'ABK-05' },
]
