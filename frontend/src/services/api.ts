import { handleMockRequest } from '../mock/handlers'

const api = {
  baseURL: '/api/v1',

  async request(method: string, url: string, config?: any) {
    const reqUrl = this.baseURL + url
    const params = config?.params || {}
    const data = config?.data

    try {
      const response = await handleMockRequest({
        method: method.toUpperCase() as any,
        url: reqUrl,
        params,
        data,
      })
      return { data: response.data, status: response.status }
    } catch (error: any) {
      if (error.status === 401) {
        const { useAuthStore } = await import('../stores/authStore')
        useAuthStore.getState().logout()
        window.location.href = '/login'
      }
      throw {
        response: { data: error.data, status: error.status },
        message: error.data?.detail || error.message || '请求失败',
      }
    }
  },

  get(url: string, config?: any) {
    return this.request('GET', url, config)
  },

  post(url: string, data?: any, config?: any) {
    return this.request('POST', url, { ...config, data })
  },

  put(url: string, data?: any, config?: any) {
    return this.request('PUT', url, { ...config, data })
  },

  delete(url: string, config?: any) {
    return this.request('DELETE', url, config)
  },
}

export default api
