import axiosInstance from '../utils/axios';

export const orderService = {
  createOrder: async (orderData) => {
    try {
      const response = await axiosInstance.post('/orders/', orderData);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to create order' };
    }
  },

  getOrders: async (filters = {}) => {
    try {
      const params = new URLSearchParams();
      
      if (filters.status) params.append('status', filters.status);
      if (filters.userId) params.append('user_id', filters.userId);
      if (filters.page) params.append('page', filters.page);
      if (filters.pageSize) params.append('page_size', filters.pageSize);
      
      const response = await axiosInstance.get(`/orders/?${params.toString()}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to fetch orders' };
    }
  },

  getOrderById: async (id) => {
    try {
      const response = await axiosInstance.get(`/orders/${id}/`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to fetch order' };
    }
  },

  updateOrderStatus: async (id, status, comment = '') => {
    try {
      const response = await axiosInstance.patch(`/orders/${id}/status/`, {
        status,
        comment,
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to update order status' };
    }
  },

  getOrderHistory: async (id) => {
    try {
      const response = await axiosInstance.get(`/orders/${id}/history/`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to fetch order history' };
    }
  },

  cancelOrder: async (id) => {
    try {
      await axiosInstance.delete(`/orders/${id}/`);
      return { success: true };
    } catch (error) {
      throw error.response?.data || { message: 'Failed to cancel order' };
    }
  },

  deleteOrder: async (id) => {
    try {
      await axiosInstance.delete(`/orders/${id}/`);
      return { success: true };
    } catch (error) {
      throw error.response?.data || { message: 'Failed to delete order' };
    }
  },

  getUserOrders: async (userId) => {
    try {
      const response = await axiosInstance.get(`/orders/?user_id=${userId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to fetch user orders' };
    }
  },
};

export default orderService;
