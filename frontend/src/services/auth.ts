import api from './api'
import type { LoginRequest, RegisterRequest, User, TokenResponse } from '../types'

export const authApi = {
  login: async (data: LoginRequest): Promise<TokenResponse> => {
    const response = await api.post('/auth/login', data)
    return response.data
  },

  register: async (data: RegisterRequest): Promise<User> => {
    const response = await api.post('/auth/register', data)
    return response.data
  },

  getProfile: async (): Promise<User> => {
    const response = await api.get('/auth/profile')
    return response.data
  },

  updateProfile: async (name: string): Promise<User> => {
    const response = await api.put('/auth/profile', null, { params: { name } })
    return response.data
  },

  refreshToken: async (refreshToken: string): Promise<TokenResponse> => {
    const response = await api.post('/auth/refresh', null, {
      params: { refresh_token: refreshToken }
    })
    return response.data
  },
}
