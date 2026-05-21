import api from './api'

export interface DigitalUser {
  id: string
  username: string
  phone: string
  status: string
  role_id?: string
  last_login?: string
  register_ip?: string
  created_at: string
  updated_at: string
  digital_count?: number
  voice_count?: number
}

export interface DigitalVideo {
  id: string
  user_id: string
  username?: string
  name: string
  type: string
  file_url?: string
  file_size?: number
  duration?: number
  status: string
  reviewer_id?: string
  review_time?: string
  review_result?: string
  reject_reason?: string
  analysis_status?: string
  analysis_issues?: string
  analysis_suggestions?: string
  processed_url?: string
  processed_status?: string
  user_confirmed?: boolean
  created_at: string
  updated_at: string
}

export interface DigitalVoice {
  id: string
  name: string
  type: string
  voice_url?: string
  status: string
  created_at: string
  updated_at: string
}

export interface VoiceAgent {
  id: string
  voice_id: string
  voice_name?: string
  speed: number
  pause: number
  tone: number
  action_sync: boolean
  drive_mode: string
  status: string
  created_at: string
  updated_at: string
}

export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  page_size: number
  total_pages: number
}

export const digitalApi = {
  listUsers: (params: {
    page?: number
    page_size?: number
    search?: string
    status?: string
    start_date?: string
    end_date?: string
  }): Promise<{ data: PaginatedResponse<DigitalUser>; status: number }> => {
    return api.get('/digital/users', { params })
  },
  getUser: (id: string): Promise<{ data: DigitalUser; status: number }> => {
    return api.get(`/digital/users/${id}`)
  },
  createUser: (data: Partial<DigitalUser>): Promise<{ data: DigitalUser; status: number }> => {
    return api.post('/digital/users', data)
  },
  updateUser: (id: string, data: Partial<DigitalUser>): Promise<{ data: DigitalUser; status: number }> => {
    return api.put(`/digital/users/${id}`, data)
  },
  deleteUser: (id: string): Promise<{ data: void; status: number }> => {
    return api.delete(`/digital/users/${id}`)
  },
  listVideos: (params: {
    page?: number
    page_size?: number
    search?: string
    type?: string
    status?: string
    user_id?: string
    analysis_status?: string
  }): Promise<{ data: PaginatedResponse<DigitalVideo>; status: number }> => {
    return api.get('/digital/videos', { params })
  },
  getVideo: (id: string): Promise<{ data: DigitalVideo; status: number }> => {
    return api.get(`/digital/videos/${id}`)
  },
  createVideo: (data: Partial<DigitalVideo>): Promise<{ data: DigitalVideo; status: number }> => {
    return api.post('/digital/videos', data)
  },
  updateVideo: (id: string, data: Partial<DigitalVideo>): Promise<{ data: DigitalVideo; status: number }> => {
    return api.put(`/digital/videos/${id}`, data)
  },
  deleteVideo: (id: string): Promise<{ data: void; status: number }> => {
    return api.delete(`/digital/videos/${id}`)
  },
  reviewVideo: (id: string, data: { result: string; reject_reason?: string }): Promise<{ data: DigitalVideo; status: number }> => {
    return api.post(`/digital/videos/${id}/review`, data)
  },
  analyzeVideo: (id: string): Promise<{ data: DigitalVideo; status: number }> => {
    return api.post(`/digital/videos/${id}/analyze`)
  },
  confirmVideo: (id: string, confirmed: boolean): Promise<{ data: DigitalVideo; status: number }> => {
    return api.post(`/digital/videos/${id}/confirm`, { confirmed })
  },
  listVoices: (params: {
    page?: number
    page_size?: number
    search?: string
    type?: string
    status?: string
  }): Promise<{ data: PaginatedResponse<DigitalVoice>; status: number }> => {
    return api.get('/digital/voices', { params })
  },
  getVoice: (id: string): Promise<{ data: DigitalVoice; status: number }> => {
    return api.get(`/digital/voices/${id}`)
  },
  createVoice: (data: Partial<DigitalVoice>): Promise<{ data: DigitalVoice; status: number }> => {
    return api.post('/digital/voices', data)
  },
  updateVoice: (id: string, data: Partial<DigitalVoice>): Promise<{ data: DigitalVoice; status: number }> => {
    return api.put(`/digital/voices/${id}`, data)
  },
  deleteVoice: (id: string): Promise<{ data: void; status: number }> => {
    return api.delete(`/digital/voices/${id}`)
  },
  listVoiceAgents: (params: {
    page?: number
    page_size?: number
    search?: string
    voice_id?: string
    status?: string
  }): Promise<{ data: PaginatedResponse<VoiceAgent>; status: number }> => {
    return api.get('/digital/voice-agents', { params })
  },
  createVoiceAgent: (data: Partial<VoiceAgent>): Promise<{ data: VoiceAgent; status: number }> => {
    return api.post('/digital/voice-agents', data)
  },
  updateVoiceAgent: (id: string, data: Partial<VoiceAgent>): Promise<{ data: VoiceAgent; status: number }> => {
    return api.put(`/digital/voice-agents/${id}`, data)
  },
  deleteVoiceAgent: (id: string): Promise<{ data: void; status: number }> => {
    return api.delete(`/digital/voice-agents/${id}`)
  },
}
