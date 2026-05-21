import api from '@/services/api';

export interface EnglishUser {
  id: string;
  username: string;
  wechat_nickname?: string;
  avatar?: string;
  openid?: string;
  email?: string;
  phone?: string;
  age?: number;
  hobby_tags?: string;
  credit_points: number;
  credit_expiry?: string;
  credit_status: string;
  level?: string;
  status: string;
  created_at: string;
}

export interface EnglishOrder {
  id: string;
  user_id: string;
  user_name?: string;
  order_no: string;
  package_type: string;
  credit_amount: number;
  price: number;
  status: string;
  payment_method?: string;
  payment_no?: string;
  credit_status: string;
  credited_at?: string;
  created_at: string;
}

export interface EnglishVideo {
  id: string;
  title: string;
  description?: string;
  url: string;
  audio_url?: string;
  subtitle_url?: string;
  duration?: number;
  theme?: string;
  hobby_tags?: string;
  difficulty_tags?: string;
  credit_cost: number;
  status: string;
  view_count: number;
  created_at: string;
}

export interface EnglishService {
  id: string;
  user_id: string;
  user_name?: string;
  service_name: string;
  service_type: string;
  model?: string;
  api_key?: string;
  config?: string;
  enabled: boolean;
  created_at: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export const englishApi = {
  listUsers: (params: {
    page?: number;
    page_size?: number;
    search?: string;
    status?: string;
    credit_status?: string;
  }): Promise<{ data: PaginatedResponse<EnglishUser>; status: number }> => {
    return api.get('/english/users', { params });
  },

  createUser: (data: Partial<EnglishUser>): Promise<{ data: EnglishUser; status: number }> => {
    return api.post('/english/users', data);
  },

  updateUser: (id: string, data: Partial<EnglishUser>): Promise<{ data: EnglishUser; status: number }> => {
    return api.put(`/english/users/${id}`, data);
  },

  deleteUser: (id: string): Promise<{ data: void; status: number }> => {
    return api.delete(`/english/users/${id}`);
  },

  listOrders: (params: {
    page?: number;
    page_size?: number;
    search?: string;
    status?: string;
    package_type?: string;
    credit_status?: string;
  }): Promise<{ data: PaginatedResponse<EnglishOrder>; status: number }> => {
    return api.get('/english/orders', { params });
  },

  createOrder: (data: Partial<EnglishOrder>): Promise<{ data: EnglishOrder; status: number }> => {
    return api.post('/english/orders', data);
  },

  updateOrder: (id: string, data: Partial<EnglishOrder>): Promise<{ data: EnglishOrder; status: number }> => {
    return api.put(`/english/orders/${id}`, data);
  },

  deleteOrder: (id: string): Promise<{ data: void; status: number }> => {
    return api.delete(`/english/orders/${id}`);
  },

  listVideos: (params: {
    page?: number;
    page_size?: number;
    search?: string;
    theme?: string;
    hobby_tags?: string;
    difficulty_tags?: string;
    status?: string;
  }): Promise<{ data: PaginatedResponse<EnglishVideo>; status: number }> => {
    return api.get('/english/videos', { params });
  },

  createVideo: (data: Partial<EnglishVideo>): Promise<{ data: EnglishVideo; status: number }> => {
    return api.post('/english/videos', data);
  },

  updateVideo: (id: string, data: Partial<EnglishVideo>): Promise<{ data: EnglishVideo; status: number }> => {
    return api.put(`/english/videos/${id}`, data);
  },

  deleteVideo: (id: string): Promise<{ data: void; status: number }> => {
    return api.delete(`/english/videos/${id}`);
  },

  publishVideo: (id: string): Promise<{ data: EnglishVideo; status: number }> => {
    return api.post(`/english/videos/${id}/publish`);
  },

  unpublishVideo: (id: string): Promise<{ data: EnglishVideo; status: number }> => {
    return api.post(`/english/videos/${id}/unpublish`);
  },

  listServices: (params: {
    page?: number;
    page_size?: number;
  }): Promise<{ data: PaginatedResponse<EnglishService>; status: number }> => {
    return api.get('/english/services', { params });
  },

  createService: (data: Partial<EnglishService>): Promise<{ data: EnglishService; status: number }> => {
    return api.post('/english/services', data);
  },

  updateService: (id: string, data: Partial<EnglishService>): Promise<{ data: EnglishService; status: number }> => {
    return api.put(`/english/services/${id}`, data);
  },

  deleteService: (id: string): Promise<{ data: void; status: number }> => {
    return api.delete(`/english/services/${id}`);
  },
};
