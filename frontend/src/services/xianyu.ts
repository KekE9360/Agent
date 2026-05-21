import api from './api'
import type { XianyuProduct, XianyuOrder, PaginatedResponse } from '../types'

export const xianyuApi = {
  listProducts: async (params: { page?: number; page_size?: number; status?: string; category?: string; search?: string }): Promise<PaginatedResponse<XianyuProduct>> => {
    const response = await api.get('/xianyu/products', { params })
    return response.data
  },

  getProduct: async (id: string): Promise<XianyuProduct> => {
    const response = await api.get(`/xianyu/products/${id}`)
    return response.data
  },

  createProduct: async (data: Partial<XianyuProduct>): Promise<XianyuProduct> => {
    const response = await api.post('/xianyu/products', data)
    return response.data
  },

  updateProduct: async (id: string, data: Partial<XianyuProduct>): Promise<XianyuProduct> => {
    const response = await api.put(`/xianyu/products/${id}`, data)
    return response.data
  },

  deleteProduct: async (id: string): Promise<void> => {
    await api.delete(`/xianyu/products/${id}`)
  },

  listOrders: async (params: { page?: number; page_size?: number; status?: string; account_id?: string; search?: string }): Promise<PaginatedResponse<XianyuOrder>> => {
    const response = await api.get('/xianyu/orders', { params })
    return response.data
  },

  getOrder: async (id: string): Promise<XianyuOrder> => {
    const response = await api.get(`/xianyu/orders/${id}`)
    return response.data
  },

  createOrder: async (data: Partial<XianyuOrder>): Promise<XianyuOrder> => {
    const response = await api.post('/xianyu/orders', data)
    return response.data
  },

  updateOrder: async (id: string, data: Partial<XianyuOrder>): Promise<XianyuOrder> => {
    const response = await api.put(`/xianyu/orders/${id}`, data)
    return response.data
  },

  updateOrderStatus: async (id: string, status: string): Promise<XianyuOrder> => {
    const response = await api.post(`/xianyu/orders/${id}/status`, null, { params: { status } })
    return response.data
  },

  deleteOrder: async (id: string): Promise<void> => {
    await api.delete(`/xianyu/orders/${id}`)
  },
}
