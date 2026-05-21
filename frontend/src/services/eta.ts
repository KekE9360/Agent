import api from '@/services/api';

export interface EtaOrder {
  id: string;
  user_name: string;
  passport_name?: string;
  passport_number?: string;
  phone?: string;
  email?: string;
  eta_id?: string;
  result_pdf_url?: string;
  birth_date?: string;
  gender?: string;
  status: string;
  source: string;
  order_no?: string;
  created_at: string;
  updated_at: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export const etaApi = {
  listOrders: (params: {
    page?: number;
    page_size?: number;
    search?: string;
    status?: string;
  }): Promise<{ data: PaginatedResponse<EtaOrder>; status: number }> => {
    return api.get('/eta/orders', { params });
  },

  getOrder: (id: string): Promise<{ data: EtaOrder; status: number }> => {
    return api.get(`/eta/orders/${id}`);
  },

  createOrder: (data: Partial<EtaOrder>): Promise<{ data: EtaOrder; status: number }> => {
    return api.post('/eta/orders', data);
  },

  updateOrder: (id: string, data: Partial<EtaOrder>): Promise<{ data: EtaOrder; status: number }> => {
    return api.put(`/eta/orders/${id}`, data);
  },

  deleteOrder: (id: string): Promise<{ data: void; status: number }> => {
    return api.delete(`/eta/orders/${id}`);
  },
};
