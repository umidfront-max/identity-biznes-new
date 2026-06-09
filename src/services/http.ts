import axios, { AxiosError, type AxiosInstance, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios'
import { ElMessage } from 'element-plus'
import { setupMockInterceptor } from '@/mock/interceptor'

const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1/'

export const http: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json;charset=UTF-8' },
})

// Attach token from localStorage on every request
http.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.set('Authorization', `Bearer ${token}`)
  return config
})

// Unwrap successful responses, surface server errors
http.interceptors.response.use(
  (response: AxiosResponse) => response.data,
  (error: AxiosError<any>) => {
    const status = error.response?.status
    const message = (error.response?.data as any)?.message || error.message || 'Request failed'

    if (status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      if (location.hash !== '#/login') location.hash = '#/login'
    } else if (status && status >= 500) {
      ElMessage.error(`Server error: ${message}`)
    } else if (status === 403) {
      ElMessage.error('Forbidden')
    } else if (status === 404) {
      ElMessage.error('Not found')
    } else if (status === 400 || status === 422) {
      ElMessage.error(message)
    }

    return Promise.reject(error)
  }
)

// Pluggable mock interceptor (intercepts requests when no real backend)
setupMockInterceptor(http)

export interface ApiListResponse<T> {
  data: T[]
  meta: { total: number; per_page: number }
  sortables?: string[]
}

export interface ApiItemResponse<T> {
  data: T
  message?: string
  success?: boolean
}

// Two-return-value pattern: [error, response]
export async function apiCall<T>(promise: Promise<T>): Promise<[null, T] | [Error, null]> {
  try {
    const response = await promise
    return [null, response]
  } catch (error) {
    return [error as Error, null]
  }
}

export interface QueryParams {
  page?: number
  per_page?: number
  search?: string | null
  sort?: string | null
}

export function defaultQuery(): QueryParams {
  return { page: 1, per_page: 10, search: null, sort: null }
}
