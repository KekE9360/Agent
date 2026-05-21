import api from './api'
import type { ApiKey, PaginatedResponse } from '../types'

export const apiKeyApi = {
  list: async (params: { page?: number; page_size?: number; enabled?: boolean; provider?: string; search?: string }): Promise<PaginatedResponse<ApiKey>> => {
    const response = await api.get('/api-keys', { params })
    return response.data
  },

  get: async (id: string): Promise<ApiKey> => {
    const response = await api.get(`/api-keys/${id}`)
    return response.data
  },

  create: async (data: Partial<ApiKey>): Promise<ApiKey> => {
    const response = await api.post('/api-keys', data)
    return response.data
  },

  update: async (id: string, data: Partial<ApiKey>): Promise<ApiKey> => {
    const response = await api.put(`/api-keys/${id}`, data)
    return response.data
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/api-keys/${id}`)
  },

  toggle: async (id: string): Promise<ApiKey> => {
    const response = await api.post(`/api-keys/${id}/toggle`)
    return response.data
  },

  recordUsage: async (id: string, tokens: number = 0): Promise<ApiKey> => {
    const response = await api.post(`/api-keys/${id}/record-usage`, null, { params: { tokens } })
    return response.data
  },
}
