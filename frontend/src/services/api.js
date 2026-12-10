import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('mini_ecommerce_access');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && original && !original._retry) {
      original._retry = true;
      const refreshToken = localStorage.getItem('mini_ecommerce_refresh');
      if (refreshToken) {
        try {
          const { data } = await axios.post(
            `${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/auth/refresh`,
            { refreshToken }
          );
          localStorage.setItem('mini_ecommerce_access', data.data.accessToken);
          localStorage.setItem('mini_ecommerce_refresh', data.data.refreshToken);
          original.headers.Authorization = `Bearer ${data.data.accessToken}`;
          return api(original);
        } catch {
          ['mini_ecommerce_access', 'mini_ecommerce_refresh', 'mini_ecommerce_user'].forEach((key) => localStorage.removeItem(key));
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(error);
  }
);

export default api;
