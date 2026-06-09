import { http, apiCall, type ApiItemResponse, type ApiListResponse, type QueryParams } from './http'

export interface Installment {
  id: number
  customer_id: number
  customer_name?: string
  tariff_id: number
  tariff_name?: string
  branch_id?: number
  amount: number
  initial_payment?: number
  term: number
  monthly_payment?: number
  total_amount?: number
  status: 'pending' | 'active' | 'frozen' | 'cancelled' | 'finished'
  started_at?: string
  finished_at?: string
  created_at?: string
  updated_at?: string
}

export interface InstallmentTransaction {
  id: number
  installment_id: number
  type_id: number
  type_name?: string
  amount: number
  comment?: string
  created_at?: string
}

export interface InstallmentGuarantor {
  id: number
  installment_id: number
  full_name: string
  passport_serial?: string
  passport_number?: string
  phone?: string
  relation?: string
}

export interface InstallmentComment {
  id: number
  installment_id: number
  author?: string
  text: string
  created_at?: string
}

export interface InstallmentDocument {
  id: number
  installment_id: number
  name: string
  url: string
  size?: number
  uploaded_at?: string
}

export interface CalculatorPayload {
  tariff_id: number
  amount: number
  term: number
  initial_payment?: number
}

export interface CalculatorResult {
  monthly_payment: number
  total_amount: number
  total_interest: number
  schedule: { month: number; payment: number; principal: number; interest: number; remaining: number }[]
}

export function getInstallmentDefault(): Installment {
  return { id: 0, customer_id: 0, tariff_id: 0, amount: 0, term: 6, status: 'pending' }
}

export function getGuarantorDefault(): InstallmentGuarantor {
  return { id: 0, installment_id: 0, full_name: '', passport_serial: '', passport_number: '', phone: '', relation: '' }
}

export function getTransactionDefault(): InstallmentTransaction {
  return { id: 0, installment_id: 0, type_id: 0, amount: 0, comment: '' }
}

export const installmentsApi = {
  list: (params?: QueryParams) => apiCall(http.get<ApiListResponse<Installment>, ApiListResponse<Installment>>('/installments', { params })),
  get: (id: number) => apiCall(http.get<ApiItemResponse<Installment>, ApiItemResponse<Installment>>(`/installments/${id}`)),
  create: (payload: Installment) => apiCall(http.post<ApiItemResponse<Installment>, ApiItemResponse<Installment>>('/installments', payload)),
  update: (payload: Installment) => apiCall(http.put<ApiItemResponse<Installment>, ApiItemResponse<Installment>>(`/installments/${payload.id}`, payload)),
  remove: (ids: number[]) => apiCall(http.delete<{ success: boolean }, { success: boolean }>('/installments', { data: { id: ids } })),
  start: (id: number) => apiCall(http.post<{ success: boolean }, { success: boolean }>(`/installments/${id}/start`)),
  cancel: (id: number) => apiCall(http.post<{ success: boolean }, { success: boolean }>(`/installments/${id}/cancel`)),
  freeze: (id: number) => apiCall(http.post<{ success: boolean }, { success: boolean }>(`/installments/${id}/freeze`)),
  finish: (id: number) => apiCall(http.post<{ success: boolean }, { success: boolean }>(`/installments/${id}/finish`)),
}

export const calculatorApi = {
  calculate: (payload: CalculatorPayload) => apiCall(http.post<ApiItemResponse<CalculatorResult>, ApiItemResponse<CalculatorResult>>('/installments/calculate', payload)),
}

export const installmentTxApi = {
  list: (installment_id: number, params?: QueryParams) => apiCall(http.get<ApiListResponse<InstallmentTransaction>, ApiListResponse<InstallmentTransaction>>(`/installments/${installment_id}/transactions`, { params })),
  create: (installment_id: number, payload: InstallmentTransaction) => apiCall(http.post<ApiItemResponse<InstallmentTransaction>, ApiItemResponse<InstallmentTransaction>>(`/installments/${installment_id}/transactions`, payload)),
  remove: (installment_id: number, ids: number[]) => apiCall(http.delete<{ success: boolean }, { success: boolean }>(`/installments/${installment_id}/transactions`, { data: { id: ids } })),
}

export const installmentGuarantorApi = {
  list: (installment_id: number, params?: QueryParams) => apiCall(http.get<ApiListResponse<InstallmentGuarantor>, ApiListResponse<InstallmentGuarantor>>(`/installments/${installment_id}/guarantors`, { params })),
  create: (installment_id: number, payload: InstallmentGuarantor) => apiCall(http.post<ApiItemResponse<InstallmentGuarantor>, ApiItemResponse<InstallmentGuarantor>>(`/installments/${installment_id}/guarantors`, payload)),
  update: (installment_id: number, payload: InstallmentGuarantor) => apiCall(http.put<ApiItemResponse<InstallmentGuarantor>, ApiItemResponse<InstallmentGuarantor>>(`/installments/${installment_id}/guarantors/${payload.id}`, payload)),
  remove: (installment_id: number, ids: number[]) => apiCall(http.delete<{ success: boolean }, { success: boolean }>(`/installments/${installment_id}/guarantors`, { data: { id: ids } })),
}

export const installmentCommentApi = {
  list: (installment_id: number, params?: QueryParams) => apiCall(http.get<ApiListResponse<InstallmentComment>, ApiListResponse<InstallmentComment>>(`/installments/${installment_id}/comments`, { params })),
  create: (installment_id: number, payload: InstallmentComment) => apiCall(http.post<ApiItemResponse<InstallmentComment>, ApiItemResponse<InstallmentComment>>(`/installments/${installment_id}/comments`, payload)),
  update: (installment_id: number, payload: InstallmentComment) => apiCall(http.put<ApiItemResponse<InstallmentComment>, ApiItemResponse<InstallmentComment>>(`/installments/${installment_id}/comments/${payload.id}`, payload)),
  remove: (installment_id: number, ids: number[]) => apiCall(http.delete<{ success: boolean }, { success: boolean }>(`/installments/${installment_id}/comments`, { data: { id: ids } })),
}

export const installmentDocumentApi = {
  list: (installment_id: number, params?: QueryParams) => apiCall(http.get<ApiListResponse<InstallmentDocument>, ApiListResponse<InstallmentDocument>>(`/installments/${installment_id}/documents`, { params })),
  remove: (installment_id: number, ids: number[]) => apiCall(http.delete<{ success: boolean }, { success: boolean }>(`/installments/${installment_id}/documents`, { data: { id: ids } })),
}
