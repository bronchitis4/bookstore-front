import axiosInstance from '../utils/axios';

export const favoritesService = {
  getFavorites: async () => {
    try {
      const response = await axiosInstance.get('/favorites/');
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to fetch favorites' };
    }
  },

  addToFavorites: async (bookId) => {
    try {
      const response = await axiosInstance.post('/favorites/add/', {
        book_id: bookId,
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to add to favorites' };
    }
  },

  removeFromFavorites: async (bookId) => {
    try {
      await axiosInstance.delete(`/favorites/${bookId}/`);
      return { success: true };
    } catch (error) {
      throw error.response?.data || { message: 'Failed to remove from favorites' };
    }
  },
};

export default favoritesService;
