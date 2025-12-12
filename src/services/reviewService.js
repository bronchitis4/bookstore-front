import axios from '../utils/axios';

const reviewService = {
  // Отримати відгуки для конкретної книги
  getReviews: async (bookId) => {
    const response = await axios.get(`/reviews/`, {
      params: { book: bookId }
    });
    return response.data;
  },

  // Створити відгук
  createReview: async (reviewData) => {
    const response = await axios.post('/reviews/', reviewData);
    return response.data;
  },

  // Оновити відгук
  updateReview: async (id, reviewData) => {
    const response = await axios.patch(`/reviews/${id}/`, reviewData);
    return response.data;
  },

  // Видалити відгук
  deleteReview: async (id) => {
    const response = await axios.delete(`/reviews/${id}/`);
    return response.data;
  }
};

export default reviewService;
