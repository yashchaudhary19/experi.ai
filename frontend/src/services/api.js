import axios from 'axios';

const API_BASE_URL = `http://${window.location.hostname}:8000`;

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Automatically add the Auth token to every request if it exists
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});


export const authAPI = {
  login: (credentials) => {
    const params = new URLSearchParams();
    params.append('username', credentials.username);
    params.append('password', credentials.password);
    return api.post('/auth/login', params, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    });
  },
  register: (userData) => api.post('/auth/register', userData),
};

export const productAPI = {
  getProducts: () => api.get('/products/'),
  addProduct: (product) => api.post('/products/', product),
  deleteProduct: (id) => api.delete(`/products/${id}`),
  scanProduct: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/scan-product/', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
};

export const reminderAPI = {
  getExpiringSoon: () => api.get('/reminders/expiring-soon'),
};

export const recipeAPI = {
  getRecommendations: () => api.get('/recipes/recommendations'),
  getManualRecipe: (product) => api.get(`/recipes/${product}`),
};

export default api;
