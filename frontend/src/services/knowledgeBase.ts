import api from './api'
import type { KnowledgeBase, PaginatedResponse } from '../types'

export const knowledgeBaseApi = {
  list: async (params: { page?: number; page_size?: number; status?: string; type?: string; search?: string }): Promise<PaginatedResponse<KnowledgeBase>> => {
    const response = await api.get('/knowledge-bases', { params })
    return response.data
  },

  get: async (id: string): Promise<KnowledgeBase> => {
    const response = await api.get(`/knowledge-bases/${id}`)
    return response.data
  },

  create: async (data: Partial<KnowledgeBase>): Promise<KnowledgeBase> => {
    const response = await api.post('/knowledge-bases', data)
    return response.data
  },

  update: async (id: string, data: Partial<KnowledgeBase>): Promise<KnowledgeBase> => {
    const response = await api.put(`/knowledge-bases/${id}`, data)
    return response.data
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/knowledge-bases/${id}`)
  },
}
