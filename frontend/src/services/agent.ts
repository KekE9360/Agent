import api from './api'
import type { Agent, AgentVersion, FlowData, PaginatedResponse } from '../types'

export const agentApi = {
  list: async (params: { page?: number; page_size?: number; status?: string }): Promise<PaginatedResponse<Agent>> => {
    const response = await api.get('/agents', { params })
    return response.data
  },

  get: async (id: string): Promise<Agent> => {
    const response = await api.get(`/agents/${id}`)
    return response.data
  },

  create: async (data: Partial<Agent>): Promise<Agent> => {
    const response = await api.post('/agents', data)
    return response.data
  },

  update: async (id: string, data: Partial<Agent>): Promise<Agent> => {
    const response = await api.put(`/agents/${id}`, data)
    return response.data
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/agents/${id}`)
  },

  copy: async (id: string): Promise<Agent> => {
    const response = await api.post(`/agents/${id}/copy`)
    return response.data
  },

  listVersions: async (agentId: string): Promise<AgentVersion[]> => {
    const response = await api.get(`/agents/${agentId}/versions`)
    return response.data
  },

  createVersion: async (agentId: string, data: { flow_data: FlowData; config: Record<string, unknown> }): Promise<AgentVersion> => {
    const response = await api.post(`/agents/${agentId}/versions`, data)
    return response.data
  },

  getVersion: async (versionId: string): Promise<AgentVersion> => {
    const response = await api.get(`/agents/versions/${versionId}`)
    return response.data
  },

  updateFlow: async (versionId: string, flowData: FlowData): Promise<AgentVersion> => {
    const response = await api.put(`/agents/versions/${versionId}/flow`, flowData)
    return response.data
  },

  publishVersion: async (versionId: string): Promise<AgentVersion> => {
    const response = await api.post(`/agents/versions/${versionId}/publish`)
    return response.data
  },
}
