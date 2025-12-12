import axiosInstance from '../utils/axios';

export const bookService = {
  getBooks: async (filters = {}) => {
    try {
      // Будуємо query параметри
      const params = new URLSearchParams();
      
      if (filters.search) params.append('search', filters.search);
      if (filters.category) params.append('category', filters.category);
      if (filters.genre) params.append('genre', filters.genre);
      if (filters.language) params.append('language', filters.language);
      if (filters.minPrice) params.append('min_price', filters.minPrice);
      if (filters.maxPrice) params.append('max_price', filters.maxPrice);
      if (filters.minYear) params.append('min_year', filters.minYear);
      if (filters.maxYear) params.append('max_year', filters.maxYear);
      if (filters.ordering) params.append('ordering', filters.ordering);
      if (filters.page) params.append('page', filters.page);
      if (filters.pageSize) params.append('page_size', filters.pageSize);
      
      const response = await axiosInstance.get(`/books/?${params.toString()}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to fetch books' };
    }
  },

  getBookById: async (id) => {
    try {
      const response = await axiosInstance.get(`/books/${id}/`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to fetch book' };
    }
  },

  createBook: async (bookData) => {
    try {
      // API очікує category_id та genre_id
      const payload = {
        ...bookData,
        category_id: bookData.category,
        genre_id: bookData.genre || null,
      };
      delete payload.category;
      delete payload.genre;
      
      console.log('Creating book with data:', payload);
      const response = await axiosInstance.post('/books/', payload);
      return response.data;
    } catch (error) {
      console.error('Create book error:', error.response?.data);
      throw error.response?.data || { message: 'Failed to create book' };
    }
  },

  updateBook: async (id, bookData) => {
    try {
      // API очікує category_id та genre_id
      const payload = { ...bookData };
      if (payload.category) {
        payload.category_id = payload.category;
        delete payload.category;
      }
      if (payload.genre !== undefined) {
        payload.genre_id = payload.genre || null;
        delete payload.genre;
      }
      
      const response = await axiosInstance.patch(`/books/${id}/`, payload);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to update book' };
    }
  },

  deleteBook: async (id) => {
    try {
      await axiosInstance.delete(`/books/${id}/`);
      return { success: true };
    } catch (error) {
      throw error.response?.data || { message: 'Failed to delete book' };
    }
  },

  searchBooks: async (query) => {
    try {
      const response = await axiosInstance.get(`/books/?search=${encodeURIComponent(query)}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to search books' };
    }
  },

  // Допоміжні методи для категорій та жанрів
  getCategories: async () => {
    try {
      const response = await axiosInstance.get('/categories/');
      // API повертає paginated response
      return response.data.results || response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to fetch categories' };
    }
  },

  getGenres: async () => {
    try {
      const response = await axiosInstance.get('/genres/');
      // API повертає paginated response
      return response.data.results || response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to fetch genres' };
    }
  },
};

export default bookService;
