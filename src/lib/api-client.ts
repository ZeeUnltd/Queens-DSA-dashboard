import axios from 'axios'
import type { ApiEnvelope } from '../types/auth'
import type {
  AccountsOpenedCount,
  ActiveBranchesCount,
  ApproveDepositRequest,
  AutoDebitRecord,
  BranchPerformanceRow,
  BranchSummaryRow,
  CustomerActionResponse,
  CustomerRegistration,
  CustomerTypeSplit,
  DepositRequest,
  InitiateDepositRequest,
  InitiateDepositResponse,
  LienRequest,
  PendingAuthorisationCount,
  ProductStatsSummary,
  RejectDepositRequest,
} from '../types/admin'
import { getStoredSession } from './auth-session'

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'https://coreinfra-001-site4.atempurl.com',
  headers: { 'Content-Type': 'application/json' },
  timeout: 15_000,
})

apiClient.interceptors.request.use((config) => {
  const session = getStoredSession()
  if (session?.token.accessToken) config.headers.Authorization = `Bearer ${session.token.accessToken}`
  return config
})

function unwrapResponse<T>(response: ApiEnvelope<T>, fallbackMessage: string) {
  if (!response || response.isSuccess !== true) {
    throw new Error(response?.message || fallbackMessage)
  }
  if (response.data === null || response.data === undefined) {
    throw new Error(response.message || fallbackMessage)
  }
  return response.data
}

async function getBlobErrorMessage(blob: Blob, fallbackMessage: string) {
  if (!blob.type.includes('json')) return fallbackMessage
  try {
    const payload = JSON.parse(await blob.text()) as { message?: string }
    return payload.message || fallbackMessage
  } catch {
    return fallbackMessage
  }
}

function getDownloadFileName(contentDisposition?: string) {
  const match = contentDisposition?.match(/filename\*?=(?:UTF-8''|")?([^";]+)/i)
  return match?.[1] ? decodeURIComponent(match[1].replace(/"$/, '')) : 'customers.csv'
}

// Dashboard metrics — /api/dashboard

export async function getPendingAuthorisationCount() {
  const { data } = await apiClient.get<ApiEnvelope<PendingAuthorisationCount>>(
    '/api/dashboard/pending-authorisation-count',
  )
  return unwrapResponse(data, 'Unable to load pending authorisation count')
}

export async function getActiveBranchesCount() {
  const { data } = await apiClient.get<ApiEnvelope<ActiveBranchesCount>>(
    '/api/dashboard/active-branches-count',
  )
  return unwrapResponse(data, 'Unable to load active branches count')
}

export async function getCustomerTypeSplit() {
  const { data } = await apiClient.get<ApiEnvelope<CustomerTypeSplit>>(
    '/api/dashboard/customer-type-split',
  )
  return unwrapResponse(data, 'Unable to load customer type split')
}

export async function getAccountsOpenedCount() {
  const { data } = await apiClient.get<ApiEnvelope<AccountsOpenedCount>>(
    '/api/dashboard/accounts-opened-count',
  )
  return unwrapResponse(data, 'Unable to load accounts opened count')
}

// Customers — /api/customers

export async function exportCustomersCsv() {
  const response = await apiClient.get<Blob>('/api/customers/export-csv', {
    responseType: 'blob',
    validateStatus: () => true,
  })
  if (response.status >= 400) {
    throw new Error(await getBlobErrorMessage(response.data, 'Unable to export customers CSV'))
  }
  if (response.data.type.includes('json')) {
    throw new Error(await getBlobErrorMessage(response.data, 'Unable to export customers CSV'))
  }

  return {
    blob: response.data,
    fileName: getDownloadFileName(response.headers['content-disposition']),
  }
}

export async function getApprovedRegistrations() {
  const { data } = await apiClient.get<ApiEnvelope<CustomerRegistration[]>>(
    '/api/customers/approved-registrations',
  )
  return unwrapResponse(data, 'Unable to load approved registrations')
}

export async function getRejectedRegistrations() {
  const { data } = await apiClient.get<ApiEnvelope<CustomerRegistration[]>>(
    '/api/customers/rejected-registrations',
  )
  return unwrapResponse(data, 'Unable to load rejected registrations')
}

async function postCustomerAction(customerId: string, action: string, fallbackMessage: string, body?: LienRequest) {
  const { data } = await apiClient.post<ApiEnvelope<CustomerActionResponse>>(
    `/api/customers/${encodeURIComponent(customerId)}/${action}`,
    body,
  )
  const result = unwrapResponse(data, fallbackMessage)
  if (!result.success) throw new Error(result.message || fallbackMessage)
  return result
}

export function restrictCustomer(customerId: string) {
  return postCustomerAction(customerId, 'restrict', 'Unable to restrict customer')
}

export function unrestrictCustomer(customerId: string) {
  return postCustomerAction(customerId, 'unrestrict', 'Unable to unrestrict customer')
}

export function blockCustomer(customerId: string) {
  return postCustomerAction(customerId, 'block', 'Unable to block customer')
}

export function unblockCustomer(customerId: string) {
  return postCustomerAction(customerId, 'unblock', 'Unable to unblock customer')
}

export function placeLien(customerId: string, body: LienRequest) {
  return postCustomerAction(customerId, 'lien', 'Unable to place lien', body)
}

export function releaseLien(customerId: string) {
  return postCustomerAction(customerId, 'lien/release', 'Unable to release lien')
}

// Branch performance — /api/Branches

export async function getBranchPerformance() {
  const { data } = await apiClient.get<ApiEnvelope<BranchPerformanceRow[]>>(
    '/api/Branches/performance',
  )
  return unwrapResponse(data, 'Unable to load branch performance')
}

export async function getBranchSummary() {
  const { data } = await apiClient.get<ApiEnvelope<BranchSummaryRow[]>>(
    '/api/Branches/summary',
  )
  return unwrapResponse(data, 'Unable to load branch summary')
}

// Product stats — /api/ProductStats

export async function getProductStatsSummary() {
  const { data } = await apiClient.get<ApiEnvelope<ProductStatsSummary[]>>(
    '/api/ProductStats/summary',
  )
  return unwrapResponse(data, 'Unable to load product stats summary')
}

export async function getAutoDebitRecords() {
  const { data } = await apiClient.get<ApiEnvelope<AutoDebitRecord[]>>(
    '/api/ProductStats/auto-debit',
  )
  return unwrapResponse(data, 'Unable to load auto-debit records')
}

// Deposit maker-checker — /api/FieldAgents

export async function initiateDeposit(body: InitiateDepositRequest) {
  const { data } = await apiClient.post<ApiEnvelope<InitiateDepositResponse>>(
    '/api/FieldAgents/initiate-deposit',
    body,
  )
  return unwrapResponse(data, 'Unable to initiate deposit')
}

export async function approveDeposit(body: ApproveDepositRequest) {
  const { data } = await apiClient.post<ApiEnvelope<InitiateDepositResponse>>(
    '/api/FieldAgents/approve-deposit',
    body,
  )
  return unwrapResponse(data, 'Unable to approve deposit')
}

export async function rejectDeposit(body: RejectDepositRequest) {
  const { data } = await apiClient.put<ApiEnvelope<InitiateDepositResponse>>(
    '/api/FieldAgents/reject-deposit',
    body,
  )
  return unwrapResponse(data, 'Unable to reject deposit')
}

export async function getPendingDepositRequests() {
  const { data } = await apiClient.get<ApiEnvelope<DepositRequest[]>>(
    '/api/FieldAgents/GetPendingDepositRequests',
  )
  return unwrapResponse(data, 'Unable to load pending deposit requests')
}

export async function getApprovedDepositRequests() {
  const { data } = await apiClient.get<ApiEnvelope<DepositRequest[]>>(
    '/api/FieldAgents/approvedDepositRequests',
  )
  return unwrapResponse(data, 'Unable to load approved deposit requests')
}

export { apiClient }
