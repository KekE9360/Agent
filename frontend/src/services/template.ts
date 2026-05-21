import api from './api'
import type { Template, PaginatedResponse } from '../types'

export const templateApi = {
  list: async (params: { page?: number; page_size?: number; status?: string; search?: string; template_type?: string }): Promise<PaginatedResponse<Template>> => {
    const response = await api.get('/templates', { params })
    return response.data
  },

  get: async (id: string): Promise<Template> => {
    const response = await api.get(`/templates/${id}`)
    return response.data
  },

  create: async (data: Partial<Template>): Promise<Template> => {
    const response = await api.post('/templates', data)
    return response.data
  },

  update: async (id: string, data: Partial<Template>): Promise<Template> => {
    const response = await api.put(`/templates/${id}`, data)
    return response.data
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/templates/${id}`)
  },

  toggle: async (id: string): Promise<Template> => {
    const response = await api.post(`/templates/${id}/toggle`)
    return response.data
  },
}
