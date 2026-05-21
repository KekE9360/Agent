import api from './api'
import type { XianyuAccount, PaginatedResponse } from '../types'

export interface AccountService {
  id: string
  account_id: string
  account_name?: string
  service_name: string
  model?: string
  api_key?: string
  config?: string
  enabled: boolean
  created_at: string
}

export interface XianyuPort {
  id: string
  name: string
  phone_number: string
  status: string
  account_count: number
  created_at: string
}

export const xianyuAccountApi = {
  list: async (params: { page?: number; page_size?: number; status?: string; search?: string }): Promise<PaginatedResponse<XianyuAccount>> => {
    const response = await api.get('/xianyu/accounts', { params })
    return response.data
  },

  get: async (id: string): Promise<XianyuAccount> => {
    const response = await api.get(`/xianyu/accounts/${id}`)
    return response.data
  },

  create: async (data: Partial<XianyuAccount>): Promise<XianyuAccount> => {
    const response = await api.post('/xianyu/accounts', data)
    return response.data
  },

  update: async (id: string, data: Partial<XianyuAccount>): Promise<XianyuAccount> => {
    const response = await api.put(`/xianyu/accounts/${id}`, data)
    return response.data
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/xianyu/accounts/${id}`)
  },

  toggle: async (id: string): Promise<XianyuAccount> => {
    const response = await api.post(`/xianyu/accounts/${id}/toggle`)
    return response.data
  },

  listServices: async (params: { page?: number; page_size?: number; account_name?: string; service_name?: string }): Promise<PaginatedResponse<AccountService>> => {
    const response = await api.get('/xianyu/accounts/services', { params })
    return response.data
  },

  createService: async (data: Partial<AccountService>): Promise<AccountService> => {
    const response = await api.post('/xianyu/accounts/services', data)
    return response.data
  },

  updateService: async (id: string, data: Partial<AccountService>): Promise<AccountService> => {
    const response = await api.put(`/xianyu/accounts/services/${id}`, data)
    return response.data
  },

  deleteService: async (id: string): Promise<void> => {
    await api.delete(`/xianyu/accounts/services/${id}`)
  },

  listPorts: async (params: { page?: number; page_size?: number; status?: string }): Promise<PaginatedResponse<XianyuPort>> => {
    const response = await api.get('/xianyu/ports', { params })
    return response.data
  },

  createPort: async (data: { name: string; phone_number: string }): Promise<XianyuPort> => {
    const response = await api.post('/xianyu/ports', data)
    return response.data
  },

  deletePort: async (id: string): Promise<void> => {
    await api.delete(`/xianyu/ports/${id}`)
  },
}
