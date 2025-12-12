import axiosInstance from '../utils/axios';

export const authService = {
  login: async (credentials) => {
    try {
      const response = await axiosInstance.post('/auth/login/', credentials);
      const { user, access, refresh } = response.data;
      
      // Зберігаємо токени та користувача
      localStorage.setItem('token', access);
      localStorage.setItem('refreshToken', refresh);
      localStorage.setItem('user', JSON.stringify(user));
      
      return { user, token: access };
    } catch (error) {
      const errorData = error.response?.data;
      // Обробка різних форматів помилок від бекенду
      if (typeof errorData === 'object' && errorData !== null) {
        // Якщо є поля з помилками валідації
        const firstError = Object.values(errorData)[0];
        const message = Array.isArray(firstError) ? firstError[0] : firstError || 'Login failed';
        throw message;
      }
      throw errorData || 'Login failed';
    }
  },

  register: async (userData) => {
    try {
      const payload = {
        email: userData.email,
        password: userData.password,
        password2: userData.password,
        name: userData.name,
      };
      console.log('Register payload:', payload); // Debug
      const response = await axiosInstance.post('/auth/register/', payload);
      const { user, access, refresh } = response.data;
      
      // Зберігаємо токени та користувача
      localStorage.setItem('token', access);
      localStorage.setItem('refreshToken', refresh);
      localStorage.setItem('user', JSON.stringify(user));
      
      return { user, token: access };
    } catch (error) {
      const errorData = error.response?.data;
      // Обробка різних форматів помилок від бекенду
      if (typeof errorData === 'object' && errorData !== null) {
        // Якщо є поля з помилками валідації
        const firstError = Object.values(errorData)[0];
        const message = Array.isArray(firstError) ? firstError[0] : firstError || 'Registration failed';
        throw message;
      }
      throw errorData || 'Registration failed';
    }
  },
  
  logout: async () => {
    try {
      const refreshToken = localStorage.getItem('refreshToken');
      if (refreshToken) {
        await axiosInstance.post('/auth/logout/', { refresh: refreshToken });
      }
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Завжди очищаємо локальне сховище
      localStorage.removeItem('token');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
    }
  },

  getCurrentUser: async () => {
    try {
      const response = await axiosInstance.get('/auth/me/');
      const user = response.data;
      
      // Оновлюємо дані користувача в localStorage
      localStorage.setItem('user', JSON.stringify(user));
      
      return user;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to get user data' };
    }
  },

  refreshToken: async () => {
    try {
      const refreshToken = localStorage.getItem('refreshToken');
      if (!refreshToken) {
        throw new Error('No refresh token');
      }
      
      const response = await axiosInstance.post('/auth/token/refresh/', {
        refresh: refreshToken,
      });
      const { access } = response.data;
      
      localStorage.setItem('token', access);
      return access;
    } catch (error) {
      // Якщо refresh не вдався - розлогінюємо
      localStorage.removeItem('token');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
      throw error;
    }
  },
};

export default authService;
