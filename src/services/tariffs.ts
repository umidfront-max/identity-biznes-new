import { http, apiCall, type ApiItemResponse, type ApiListResponse, type QueryParams } from './http'

export interface Tariff {
  id: number
  name: string
  description?: string
  min_amount: number
  max_amount: number
  min_term: number
  max_term: number
  interest_rate: number
  initial_payment_percent?: number
  status?: number
  created_at?: string
  updated_at?: string
}

export function getTariffDefault(): Tariff {
  return { id: 0, name: '', description: '', min_amount: 100000, max_amount: 50000000, min_term: 1, max_term: 24, interest_rate: 30, initial_payment_percent: 0, status: 1 }
}

export const tariffsApi = {
  list: (params?: QueryParams) => apiCall(http.get<ApiListResponse<Tariff>, ApiListResponse<Tariff>>('/installments/tariffs', { params })),
  get: (id: number) => apiCall(http.get<ApiItemResponse<Tariff>, ApiItemResponse<Tariff>>(`/installments/tariffs/${id}`)),
  create: (payload: Tariff) => apiCall(http.post<ApiItemResponse<Tariff>, ApiItemResponse<Tariff>>('/installments/tariffs', payload)),
  update: (payload: Tariff) => apiCall(http.put<ApiItemResponse<Tariff>, ApiItemResponse<Tariff>>(`/installments/tariffs/${payload.id}`, payload)),
  remove: (ids: number[]) => apiCall(http.delete<{ success: boolean }, { success: boolean }>('/installments/tariffs', { data: { id: ids } })),
}
