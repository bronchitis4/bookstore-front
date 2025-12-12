import axiosInstance from '../utils/axios';

export const cartService = {
  getCart: async () => {
    try {
      const response = await axiosInstance.get('/cart/');
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to fetch cart' };
    }
  },

  addToCart: async (bookId, quantity = 1) => {
    try {
      const response = await axiosInstance.post('/cart/add/', {
        book_id: bookId,
        quantity,
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to add to cart' };
    }
  },

  updateCartItem: async (bookId, quantity) => {
    try {
      const response = await axiosInstance.patch(`/cart/${bookId}/`, {
        quantity,
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to update cart item' };
    }
  },

  removeFromCart: async (bookId) => {
    try {
      await axiosInstance.delete(`/cart/${bookId}/delete/`);
      return { success: true };
    } catch (error) {
      throw error.response?.data || { message: 'Failed to remove from cart' };
    }
  },

  clearCart: async () => {
    try {
      await axiosInstance.delete('/cart/clear/');
      return { success: true };
    } catch (error) {
      throw error.response?.data || { message: 'Failed to clear cart' };
    }
  },
};

export default cartService;
