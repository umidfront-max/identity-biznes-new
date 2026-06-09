import { http, apiCall, type ApiListResponse, type QueryParams } from './http'

export interface ActivityLog {
  id: number
  username: string
  action: string
  ip?: string
  device?: string
  created_at?: string
  details?: string
}

export const activeLogsApi = {
  list: (params?: QueryParams) => apiCall(http.get<ApiListResponse<ActivityLog>, ApiListResponse<ActivityLog>>('/management/logs', { params })),
}
