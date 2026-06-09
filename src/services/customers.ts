import { http, apiCall, type ApiItemResponse, type ApiListResponse, type QueryParams } from './http'

export interface Customer {
  id: number
  first_name: string
  last_name: string
  middle_name?: string
  passport_serial?: string
  passport_number?: string
  passport_pinfl?: string
  birth_date?: string
  birth_place?: string
  gender?: number
  phone?: string
  email?: string
  region_id?: number
  district_id?: number
  mahalla_id?: number
  address?: string
  status?: number
  created_at?: string
  updated_at?: string
}

export interface CustomerAddress {
  id: number
  customer_id: number
  region_id: number
  district_id: number
  mahalla_id?: number
  address: string
  type?: string
}

export interface CustomerCard {
  id: number
  customer_id: number
  number: string
  type: 'humo' | 'uzcard' | 'visa'
  holder_name?: string
  expiry?: string
}

export interface CustomerPhone {
  id: number
  customer_id: number
  phone: string
  type?: 'main' | 'extra' | 'work'
  is_verified?: boolean
}

export function getCustomerDefault(): Customer {
  return { id: 0, first_name: '', last_name: '', middle_name: '', passport_serial: '', passport_number: '', passport_pinfl: '', phone: '', email: '', address: '', gender: 1, status: 1 }
}

export function getAddressDefault(): CustomerAddress {
  return { id: 0, customer_id: 0, region_id: 0, district_id: 0, address: '', type: 'home' }
}

export function getCardDefault(): CustomerCard {
  return { id: 0, customer_id: 0, number: '', type: 'humo' }
}

export function getPhoneDefault(): CustomerPhone {
  return { id: 0, customer_id: 0, phone: '', type: 'main' }
}

export const customersApi = {
  list: (params?: QueryParams) => apiCall(http.get<ApiListResponse<Customer>, ApiListResponse<Customer>>('/customers', { params })),
  get: (id: number) => apiCall(http.get<ApiItemResponse<Customer>, ApiItemResponse<Customer>>(`/customers/${id}`)),
  create: (payload: Customer) => apiCall(http.post<ApiItemResponse<Customer>, ApiItemResponse<Customer>>('/customers', payload)),
  update: (payload: Customer) => apiCall(http.put<ApiItemResponse<Customer>, ApiItemResponse<Customer>>(`/customers/${payload.id}`, payload)),
  remove: (ids: number[]) => apiCall(http.delete<{ success: boolean }, { success: boolean }>('/customers', { data: { id: ids } })),
  // Passport lookup helpers
  passportLookup: (serial: string, number: string, birth_date: string) =>
    apiCall(http.get<ApiItemResponse<Customer>, ApiItemResponse<Customer>>('/customers/passport-info', { params: { serial, number, birth_date } })),
}

export const customerAddressApi = {
  list: (customer_id: number, params?: QueryParams) => apiCall(http.get<ApiListResponse<CustomerAddress>, ApiListResponse<CustomerAddress>>(`/customers/${customer_id}/addresses`, { params })),
  create: (customer_id: number, payload: CustomerAddress) => apiCall(http.post<ApiItemResponse<CustomerAddress>, ApiItemResponse<CustomerAddress>>(`/customers/${customer_id}/addresses`, payload)),
  update: (customer_id: number, payload: CustomerAddress) => apiCall(http.put<ApiItemResponse<CustomerAddress>, ApiItemResponse<CustomerAddress>>(`/customers/${customer_id}/addresses/${payload.id}`, payload)),
  remove: (customer_id: number, ids: number[]) => apiCall(http.delete<{ success: boolean }, { success: boolean }>(`/customers/${customer_id}/addresses`, { data: { id: ids } })),
}

export const customerCardApi = {
  list: (customer_id: number, params?: QueryParams) => apiCall(http.get<ApiListResponse<CustomerCard>, ApiListResponse<CustomerCard>>(`/customers/${customer_id}/cards`, { params })),
  create: (customer_id: number, payload: CustomerCard) => apiCall(http.post<ApiItemResponse<CustomerCard>, ApiItemResponse<CustomerCard>>(`/customers/${customer_id}/cards`, payload)),
  update: (customer_id: number, payload: CustomerCard) => apiCall(http.put<ApiItemResponse<CustomerCard>, ApiItemResponse<CustomerCard>>(`/customers/${customer_id}/cards/${payload.id}`, payload)),
  remove: (customer_id: number, ids: number[]) => apiCall(http.delete<{ success: boolean }, { success: boolean }>(`/customers/${customer_id}/cards`, { data: { id: ids } })),
}

export const customerPhoneApi = {
  list: (customer_id: number, params?: QueryParams) => apiCall(http.get<ApiListResponse<CustomerPhone>, ApiListResponse<CustomerPhone>>(`/customers/${customer_id}/phones`, { params })),
  create: (customer_id: number, payload: CustomerPhone) => apiCall(http.post<ApiItemResponse<CustomerPhone>, ApiItemResponse<CustomerPhone>>(`/customers/${customer_id}/phones`, payload)),
  update: (customer_id: number, payload: CustomerPhone) => apiCall(http.put<ApiItemResponse<CustomerPhone>, ApiItemResponse<CustomerPhone>>(`/customers/${customer_id}/phones/${payload.id}`, payload)),
  remove: (customer_id: number, ids: number[]) => apiCall(http.delete<{ success: boolean }, { success: boolean }>(`/customers/${customer_id}/phones`, { data: { id: ids } })),
}
