import { http, apiCall, type ApiItemResponse, type ApiListResponse, type QueryParams } from './http'
import type { User } from './users'

export interface ChangePasswordPayload {
  old_password: string
  new_password: string
  confirm_password: string
}

export const profileApi = {
  me: () => apiCall(http.get<ApiItemResponse<User>, ApiItemResponse<User>>('/profile/me')),
  update: (payload: Partial<User>) => apiCall(http.put<ApiItemResponse<User>, ApiItemResponse<User>>('/profile/me', payload)),
  changePassword: (payload: ChangePasswordPayload) =>
    apiCall(http.post<{ success: boolean }, { success: boolean }>('/profile/change-password', payload)),
  myLogs: (params?: QueryParams) =>
    apiCall(http.get<ApiListResponse<any>, ApiListResponse<any>>('/profile/logs', { params })),
}
