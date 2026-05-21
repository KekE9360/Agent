import api from './api'
import type { DebugSession, DebugExecuteResponse } from '../types'

export const debugApi = {
  createSession: async (agentId: string, version?: number): Promise<DebugSession> => {
    const response = await api.post('/debug/sessions', { agent_id: agentId, version })
    return response.data
  },

  execute: async (sessionId: string, userInput: string, variables?: Record<string, unknown>): Promise<DebugExecuteResponse> => {
    const response = await api.post(`/debug/sessions/${sessionId}/execute`, {
      session_id: sessionId,
      user_input: userInput,
      variables: variables || {},
    })
    return response.data
  },

  getSession: async (sessionId: string): Promise<DebugSession> => {
    const response = await api.get(`/debug/sessions/${sessionId}`)
    return response.data
  },

  deleteSession: async (sessionId: string): Promise<void> => {
    await api.delete(`/debug/sessions/${sessionId}`)
  },
}
