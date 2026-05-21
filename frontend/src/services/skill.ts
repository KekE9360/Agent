import api from './api'
import type { Skill, PaginatedResponse } from '../types'

export const skillApi = {
  list: async (params: { page?: number; page_size?: number; category?: string; search?: string }): Promise<PaginatedResponse<Skill>> => {
    const response = await api.get('/skills', { params })
    return response.data
  },

  get: async (id: string): Promise<Skill> => {
    const response = await api.get(`/skills/${id}`)
    return response.data
  },

  create: async (data: Partial<Skill>): Promise<Skill> => {
    const response = await api.post('/skills', data)
    return response.data
  },

  update: async (id: string, data: Partial<Skill>): Promise<Skill> => {
    const response = await api.put(`/skills/${id}`, data)
    return response.data
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/skills/${id}`)
  },

  getCategories: async (): Promise<string[]> => {
    const response = await api.get('/skills/categories')
    return response.data
  },
}
