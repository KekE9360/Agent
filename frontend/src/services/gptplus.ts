import api from './api'

export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  page_size: number
}

export interface GptPlusOrder {
  id: string
  user_id: string
  tenant_id: string
  plan_id: string
  plan_name: string
  price: number
  duration: number
  status: string
  service_type: string
  redemption_code?: string
  gift_card_code?: string
  gpt_token?: string
  gpt_username?: string
  gpt_password?: string
  start_date?: string
  end_date?: string
  created_at: string
  updated_at: string
}

export interface GptPlusOrderCreate {
  plan_id: string
  plan_name: string
  price: number
  duration: number
  service_type?: string
}

export interface RedeemCodeRequest {
  redemption_code: string
}

export interface BindTokenRequest {
  token: string
}

export interface BindAccountRequest {
  username: string
  password: string
}

export const gptplusApi = {
  createOrder: (data: GptPlusOrderCreate): Promise<{ data: GptPlusOrder; status: number }> => {
    return api.post('/gptplus/orders', data)
  },

  redeemCode: (data: RedeemCodeRequest): Promise<{ data: { gift_card_code: string }; status: number }> => {
    return api.post('/gptplus/redeem', data)
  },

  bindToken: (token: string): Promise<{ data: void; status: number }> => {
    return api.post('/gptplus/bind-token', { token })
  },

  bindAccount: (data: BindAccountRequest): Promise<{ data: void; status: number }> => {
    return api.post('/gptplus/bind-account', data)
  },

  listOrders: (params?: {
    page?: number
    page_size?: number
    status?: string
  }): Promise<{ data: PaginatedResponse<GptPlusOrder>; status: number }> => {
    return api.get('/gptplus/orders', { params })
  },

  getSubscription: (): Promise<{ data: GptPlusOrder; status: number }> => {
    return api.get('/gptplus/subscription')
  },

  cancel: (): Promise<{ data: void; status: number }> => {
    return api.post('/gptplus/cancel')
  },

  renew: (data: { plan_id: string; plan_name: string; price: number; duration: number }): Promise<{ data: GptPlusOrder; status: number }> => {
    return api.post('/gptplus/renew', data)
  },
}
