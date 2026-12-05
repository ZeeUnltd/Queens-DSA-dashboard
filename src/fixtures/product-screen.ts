export type ProductAutoDebitPreviewRow = {
  customer: string
  initials?: string
  amount: number
  frequency: 'Monthly' | 'Weekly'
  initiator: string
  status: 'Pending'
}

export type ProductSavingsPreviewRow = {
  customer: string
  status: 'Partial' | 'Pending' | 'Completed'
  target: number
  saved: number
  enrolled: string
}

export const productScreenSummaryFixture = [
  { label: 'Auto Debit', value: 823 },
  { label: 'Queens Stash', value: 193 },
  { label: 'Queens Lock', value: 8 },
  { label: 'My Kolo', value: 5 },
] as const

export const productAutoDebitFixture: ProductAutoDebitPreviewRow[] = [
  { customer: 'Kunle Bamidele', initials: 'MS', amount: 629500, frequency: 'Monthly', initiator: 'Ngozi Kenneth', status: 'Pending' },
  { customer: 'Zenith Traders Ltd.', amount: 517000, frequency: 'Weekly', initiator: 'Rukayat Lawal', status: 'Pending' },
  { customer: 'Bashir Kone', amount: 1900000, frequency: 'Monthly', initiator: 'Praise Alphonso', status: 'Pending' },
  { customer: 'Farida Mohammed', amount: 590000, frequency: 'Weekly', initiator: 'Rukayat Lawal', status: 'Pending' },
  { customer: 'Farida Mohammed', amount: 800000, frequency: 'Weekly', initiator: 'Segun Afolabi', status: 'Pending' },
]

export const productSavingsFixture: ProductSavingsPreviewRow[] = [
  { customer: 'Farida Mohammed', status: 'Partial', target: 2000000, saved: 529500, enrolled: '22 Jul 2026' },
  { customer: 'Kunle Bamidele', status: 'Pending', target: 500000, saved: 0, enrolled: '22 Jul 2026' },
  { customer: 'Bashir Kone', status: 'Completed', target: 1900000, saved: 1900000, enrolled: '22 Jul 2026' },
  { customer: 'Zenith Traders Ltd.', status: 'Completed', target: 3000000, saved: 3000000, enrolled: '22 Jul 2026' },
  { customer: 'Bamidele Peters', status: 'Pending', target: 1000000, saved: 0, enrolled: '22 Jul 2026' },
  { customer: 'Fatai Ahmed', status: 'Completed', target: 800000, saved: 800000, enrolled: '22 Jul 2026' },
  { customer: 'Bambi Olaide', status: 'Partial', target: 800000, saved: 500000, enrolled: '22 Jul 2026' },
  { customer: 'Saheed Balogun', status: 'Completed', target: 1200000, saved: 1200000, enrolled: '22 Jul 2026' },
]

export const productNotificationsFixture = [
  { category: 'Transaction Alerts', subscribers: '6,748', enabled: true },
  { category: 'Balance Update', subscribers: '1,483', enabled: true },
  { category: 'Log in Alert', subscribers: '12,4678', enabled: false },
  { category: 'Promotional Offers', subscribers: '12,4678', enabled: true },
] as const
