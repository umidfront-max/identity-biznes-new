import { http, apiCall, type ApiItemResponse, type ApiListResponse, type QueryParams } from './http'

export interface Role {
  id: number
  name: string
  description?: string
  permissions?: string[]
  created_at?: string
  updated_at?: string
}

export function getRoleDefault(): Role {
  return { id: 0, name: '', description: '', permissions: [] }
}

export const rolesApi = {
  list: (params?: QueryParams) => apiCall(http.get<ApiListResponse<Role>, ApiListResponse<Role>>('/management/roles', { params })),
  get: (id: number) => apiCall(http.get<ApiItemResponse<Role>, ApiItemResponse<Role>>(`/management/roles/${id}`)),
  create: (payload: Role) => apiCall(http.post<ApiItemResponse<Role>, ApiItemResponse<Role>>('/management/roles', payload)),
  update: (payload: Role) => apiCall(http.put<ApiItemResponse<Role>, ApiItemResponse<Role>>(`/management/roles/${payload.id}`, payload)),
  remove: (ids: number[]) => apiCall(http.delete<{ success: boolean }, { success: boolean }>('/management/roles', { data: { id: ids } })),
}
