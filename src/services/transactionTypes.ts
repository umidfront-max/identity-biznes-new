import { http, apiCall, type ApiItemResponse, type ApiListResponse, type QueryParams } from './http'

export interface TransactionType {
  id: number
  name: string
  code?: string
  description?: string
  is_income?: boolean
  status?: number
  created_at?: string
  updated_at?: string
}

export function getTransactionTypeDefault(): TransactionType {
  return { id: 0, name: '', code: '', description: '', is_income: false, status: 1 }
}

export const transactionTypesApi = {
  list: (params?: QueryParams) => apiCall(http.get<ApiListResponse<TransactionType>, ApiListResponse<TransactionType>>('/installments/transaction-types', { params })),
  get: (id: number) => apiCall(http.get<ApiItemResponse<TransactionType>, ApiItemResponse<TransactionType>>(`/installments/transaction-types/${id}`)),
  create: (payload: TransactionType) => apiCall(http.post<ApiItemResponse<TransactionType>, ApiItemResponse<TransactionType>>('/installments/transaction-types', payload)),
  update: (payload: TransactionType) => apiCall(http.put<ApiItemResponse<TransactionType>, ApiItemResponse<TransactionType>>(`/installments/transaction-types/${payload.id}`, payload)),
  remove: (ids: number[]) => apiCall(http.delete<{ success: boolean }, { success: boolean }>('/installments/transaction-types', { data: { id: ids } })),
}
