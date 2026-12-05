import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios'
import type { ApiEnvelope, AuthData, AuthResponse, LoginRequest, RefreshTokenRequest } from '../types/auth'
import type {
  AccountsOpenedCount,
  ActiveBranchesCount,
  ApproveDepositRequest,
  AutoDebitSummary,
  BranchPerformanceRow,
  BranchSummaryRow,
  CustomerActionResponse,
  CustomerRegistration,
  CustomerTypeSplit,
  InitiateDepositRequest,
  InitiateDepositResponse,
  LienRequest,
  PendingApprovalRecord,
  PendingApprovalResult,
  PendingAuthorisationCount,
  ProductStatsSummary,
  RejectDepositRequest,
} from '../types/admin'
import { clearAuthSession, getStoredSession, saveAuthSession } from './auth-session'

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'https://coreinfra-001-site1.atempurl.com',
  headers: { 'Content-Type': 'application/json' },
  timeout: 15_000,
})

let refreshPromise: Promise<string> | null = null

function normalizeAuthData(data: AuthData, previous?: AuthData): AuthData {
  const userDetails = data.userDetails ?? previous?.userDetails
  if (!data.token?.accessToken || !data.token.refreshToken || !userDetails) {
    throw new Error('The sign-in response did not contain a valid user session.')
  }

  return {
    ...data,
    userDetails: {
      ...userDetails,
      userName: userDetails.userName || previous?.userDetails.userName || '',
      isRM: userDetails.isRM ?? previous?.userDetails.isRM ?? false,
    },
  }
}

function unwrapAuthResponse(response: AuthResponse, fallbackMessage: string, previous?: AuthData) {
  const isSuccess = response.isSuccess ?? response.IsSuccess
  const message = response.message ?? response.Message
  const data = response.data ?? response.Data
  if (isSuccess !== true) throw new Error(message || fallbackMessage)
  if (!data) throw new Error(message || fallbackMessage)
  return normalizeAuthData(data, previous)
}

export async function login(request: LoginRequest) {
  const { data } = await apiClient.post<AuthResponse>('/api/dashboard/Dashboard Login', request)
  return unwrapAuthResponse(data, 'Unable to log in. Please check your credentials.')
}

export async function refreshAccessToken() {
  if (refreshPromise) return refreshPromise

  const current = getStoredSession()
  if (!current) throw new Error('No active session to refresh.')

  const request: RefreshTokenRequest = {
    refreshToken: current.token.refreshToken,
    username: current.userDetails.userName,
  }

  refreshPromise = apiClient
    .post<AuthResponse>('/api/Auth/refressAccessToken', request)
    .then(({ data }) => unwrapAuthResponse(data, 'Unable to refresh your session.', current))
    .then((authData) => {
      saveAuthSession(authData)
      return authData.token.accessToken
    })
    .catch((error: unknown) => {
      clearAuthSession()
      throw error
    })
    .finally(() => {
      refreshPromise = null
    })

  return refreshPromise
}

apiClient.interceptors.request.use((config) => {
  const session = getStoredSession()
  if (session?.token.accessToken) config.headers.Authorization = `Bearer ${session.token.accessToken}`
  return config
})

apiClient.interceptors.response.use(undefined, async (error: AxiosError<{ message?: string; Message?: string }>) => {
  const status = error.response?.status
  const serverMessage = error.response?.data?.message ?? error.response?.data?.Message
  const original = error.config as (InternalAxiosRequestConfig & { _retry?: boolean }) | undefined
  const requestUrl = original?.url?.toLowerCase() ?? ''
  const isAuthRequest = requestUrl.includes('/api/dashboard/dashboard login')
    || requestUrl.includes('/api/auth/refressaccesstoken')

  if (
    status === 401
    && original
    && !original._retry
    && !isAuthRequest
    && getStoredSession()?.token.refreshToken
  ) {
    original._retry = true
    const token = await refreshAccessToken()
    original.headers.Authorization = `Bearer ${token}`
    return apiClient(original)
  }

  if (status === 401) return Promise.reject(new Error(serverMessage || 'This endpoint requires an authenticated session (HTTP 401).'))
  if (status === 403) return Promise.reject(new Error(serverMessage || 'You do not have permission to access this endpoint (HTTP 403).'))
  if (status === 404) return Promise.reject(new Error(serverMessage || 'The API endpoint was not found (HTTP 404).'))
  if (!error.response) return Promise.reject(new Error('Unable to reach the API host. Check the network connection and API URL.'))
  return Promise.reject(new Error(serverMessage || `API request failed with status ${status}.`))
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

type ApiListPage<T> = {
  data?: T[]
  Data?: T[]
}

function unwrapListOrCount<T>(response: ApiEnvelope<T[] | ApiListPage<T> | number>, fallbackMessage: string) {
  const result = unwrapResponse(response, fallbackMessage)
  if (typeof result === 'number' || Array.isArray(result)) return result
  if (Array.isArray(result.data)) return result.data
  if (Array.isArray(result.Data)) return result.Data
  throw new Error(`${fallbackMessage}: the API returned an unsupported response shape.`)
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

export async function getPendingCustomerRegistrations() {
  const { data } = await apiClient.get<ApiEnvelope<PendingApprovalRecord[] | ApiListPage<PendingApprovalRecord> | number>>(
    '/api/customers/pending-registrations',
    { params: { PageNumber: 1, PageSize: 7 } },
  )
  return unwrapListOrCount(data, 'Unable to load pending customer registrations')
}

export async function getPendingWithdrawalRequests() {
  const { data } = await apiClient.get<ApiEnvelope<PendingApprovalResult | ApiListPage<PendingApprovalRecord>>>(
    '/api/FieldAgents/GetPendingWithdrawalRequests',
  )
  return unwrapListOrCount(data, 'Unable to load pending withdrawal requests')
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
  const { data } = await apiClient.get<ApiEnvelope<ProductStatsSummary>>(
    '/api/ProductStats/summary',
  )
  return unwrapResponse(data, 'Unable to load product stats summary')
}

export async function getAutoDebitSummary() {
  const { data } = await apiClient.get<ApiEnvelope<AutoDebitSummary>>(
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
  const { data } = await apiClient.get<ApiEnvelope<PendingApprovalResult | ApiListPage<PendingApprovalRecord>>>(
    '/api/FieldAgents/GetPendingDepositRequests',
  )
  return unwrapListOrCount(data, 'Unable to load pending deposit requests')
}

export async function getApprovedDepositRequests() {
  const { data } = await apiClient.get<ApiEnvelope<PendingApprovalResult | ApiListPage<PendingApprovalRecord>>>(
    '/api/FieldAgents/approvedDepositRequests',
  )
  return unwrapListOrCount(data, 'Unable to load approved deposit requests')
}

export { apiClient }
