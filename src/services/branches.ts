import { http, apiCall, type ApiItemResponse, type ApiListResponse, type QueryParams } from './http'

export interface Branch {
  id: number
  name: string
  address: string
  inn: string
  created_at?: string
  updated_at?: string
}

export function getBranchDefault(): Branch {
  return { id: 0, name: '', address: '', inn: '' }
}

export const branchesApi = {
  list: (params?: QueryParams) => apiCall(http.get<ApiListResponse<Branch>, ApiListResponse<Branch>>('/management/branches', { params })),
  get: (id: number) => apiCall(http.get<ApiItemResponse<Branch>, ApiItemResponse<Branch>>(`/management/branches/${id}`)),
  create: (payload: Branch) => apiCall(http.post<ApiItemResponse<Branch>, ApiItemResponse<Branch>>('/management/branches', payload)),
  update: (payload: Branch) => apiCall(http.put<ApiItemResponse<Branch>, ApiItemResponse<Branch>>(`/management/branches/${payload.id}`, payload)),
  remove: (ids: number[]) => apiCall(http.delete<{ success: boolean }, { success: boolean }>('/management/branches', { data: { id: ids } })),
}
