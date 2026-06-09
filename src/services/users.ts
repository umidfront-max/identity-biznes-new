import { http, apiCall, type ApiItemResponse, type ApiListResponse, type QueryParams } from './http'

export interface User {
  id: number
  username: string
  first_name: string
  last_name: string
  phone?: string
  email?: string
  branch_id?: number
  role_id?: number
  status?: number
  created_at?: string
  updated_at?: string
}

export function getUserDefault(): User {
  return { id: 0, username: '', first_name: '', last_name: '', phone: '', email: '', status: 1 }
}

export const usersApi = {
  list: (params?: QueryParams) => apiCall(http.get<ApiListResponse<User>, ApiListResponse<User>>('/management/users', { params })),
  get: (id: number) => apiCall(http.get<ApiItemResponse<User>, ApiItemResponse<User>>(`/management/users/${id}`)),
  create: (payload: User) => apiCall(http.post<ApiItemResponse<User>, ApiItemResponse<User>>('/management/users', payload)),
  update: (payload: User) => apiCall(http.put<ApiItemResponse<User>, ApiItemResponse<User>>(`/management/users/${payload.id}`, payload)),
  remove: (ids: number[]) => apiCall(http.delete<{ success: boolean }, { success: boolean }>('/management/users', { data: { id: ids } })),
}
