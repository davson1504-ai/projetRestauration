import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

// Créer une instance axios
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Intercepteur pour ajouter le token JWT
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Intercepteur pour gérer les erreurs d'authentification
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ========== AUTHENTIFICATION ==========
export const authAPI = {
  register: (userData) => api.post('/auth/register', userData),
  login: (credentials) => api.post('/auth/login', credentials),
  me: () => api.get('/auth/me'),
};

// ========== PLATS ==========
export const dishesAPI = {
  getAll: () => api.get('/dishes'),
  getById: (id) => api.get(`/dishes/${id}`),
};

// ========== MENU DU JOUR ==========
export const menuAPI = {
  getToday: () => api.get('/menu-of-the-day'),
  getByDate: (date) => api.get(`/menu-of-the-day/${date}`),
};

// ========== COMMANDES ==========
export const ordersAPI = {
  create: (orderData) => api.post('/orders', orderData),
  getMyOrders: () => api.get('/orders/my-orders'),
  getById: (id) => api.get(`/orders/${id}`),
};

// ========== PARAMÈTRES ==========
export const settingsAPI = {
  getAll: () => api.get('/settings'),
  getByKey: (key) => api.get(`/settings/${key}`),
};

// ========== ADMIN - PLATS ==========
export const adminDishesAPI = {
  create: (formData) => api.post('/admin/dishes', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  update: (id, formData) => api.patch(`/admin/dishes/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  delete: (id) => api.delete(`/admin/dishes/${id}`),
  notifyClients: (id) => api.post(`/admin/dishes/${id}/notify`),
  addOption: (dishId, option) => api.post(`/admin/dishes/${dishId}/options`, option),
  deleteOption: (optionId) => api.delete(`/admin/dish-options/${optionId}`),
};

// ========== ADMIN - PLANNING MENU ==========
export const adminMenuAPI = {
  getPlanning: (startDate, endDate) => api.get('/admin/menu-planning', {
    params: { startDate, endDate }
  }),
  addToPlanning: (data) => api.post('/admin/menu-planning', data),
  removeFromPlanning: (id) => api.delete(`/admin/menu-planning/${id}`),
};

// ========== ADMIN - COMMANDES ==========
export const adminOrdersAPI = {
  getAll: (status) => api.get('/admin/orders', { params: { status } }),
  updateStatus: (id, status) => api.patch(`/admin/orders/${id}/status`, { status }),
};

// ========== ADMIN - PARAMÈTRES ==========
export const adminSettingsAPI = {
  get: () => api.get('/admin/settings'),
  update: (settings) => api.patch('/admin/settings', settings),
};

export default api;
