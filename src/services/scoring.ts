import { http, apiCall, type ApiItemResponse, type ApiListResponse, type QueryParams } from './http'

export enum ScoringStatus {
  PENDING = 'pending',
  SUCCESS = 'success',
  FAILED = 'failed',
}

export interface ScoringBase<TRequest = any, TResponse = any> {
  id: number
  status: ScoringStatus | string
  request: TRequest
  response?: TResponse
  customer_id?: number
  customer_name?: string
  created_at?: string
  updated_at?: string
}

// Request payload shapes
export interface PassportRequest { serial: string; number: string; birth_date: string }
export interface PhoneRequest { phone: string }
export interface CardRequest { card_number: string; expiry: string }
export interface PinflRequest { pinfl: string }

// Response shapes (simplified)
export interface CreditHistoryReport { score: number; bad_debts: number; loans_count: number; details: any[] }
export interface HumoReport { months: { month: string; amount: number; details: any[] }[]; total: number }
export interface UzcardReport { months: { month: string; amount: number; details: any[] }[]; total: number }
export interface PensionReport { type: string; amount: number; period: string }
export interface MibReport { records: { case: string; status: string; amount?: number; date?: string }[] }
export interface TaxReport { total_income: number; total_paid: number; year: number; entries: any[] }
export interface InpsReport { months: { month: string; amount: number }[]; total: number }

function makeApi<TReq, TRes>(path: string) {
  return {
    list: (params?: QueryParams) =>
      apiCall(http.get<ApiListResponse<ScoringBase<TReq, TRes>>, ApiListResponse<ScoringBase<TReq, TRes>>>(path, { params })),
    get: (id: number) =>
      apiCall(http.get<ApiItemResponse<ScoringBase<TReq, TRes>>, ApiItemResponse<ScoringBase<TReq, TRes>>>(`${path}/${id}`)),
    create: (payload: TReq & { customer_id?: number }) =>
      apiCall(http.post<ApiItemResponse<ScoringBase<TReq, TRes>>, ApiItemResponse<ScoringBase<TReq, TRes>>>(path, payload)),
    remove: (ids: number[]) =>
      apiCall(http.delete<{ success: boolean }, { success: boolean }>(path, { data: { id: ids } })),
  }
}

export const creditHistoryApi = makeApi<PassportRequest, CreditHistoryReport>('/scoring/credit-history')
export const humoApi = makeApi<CardRequest, HumoReport>('/scoring/humo')
export const uzcardApi = makeApi<CardRequest, UzcardReport>('/scoring/uzcard')
export const pensionApi = makeApi<PinflRequest, PensionReport>('/scoring/pension-info')
export const mibApi = makeApi<PinflRequest, MibReport>('/scoring/mib')
export const taxApi = makeApi<PinflRequest, TaxReport>('/scoring/tax')
export const inpsApi = makeApi<PinflRequest, InpsReport>('/scoring/inps-history')

// Status chip helper
export const statusMap: Record<string, { label: string; color: string }> = {
  pending: { label: 'В процессе', color: '#f59e0b' },
  success: { label: 'Успех', color: '#10b981' },
  failed: { label: 'Ошибка', color: '#ef4444' },
}
