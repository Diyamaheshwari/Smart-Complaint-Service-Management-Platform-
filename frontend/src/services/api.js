import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8081/api',
});

api.interceptors.request.use((config) => {
  const user = JSON.parse(localStorage.getItem('user'));
  if (user && user.token) {
    config.headers.Authorization = `Bearer ${user.token}`;
  }
  return config;
});

export default api;
export const authService = {
  login: (data) => api.post('/auth/signin', data),
  register: (data) => api.post('/auth/signup', data),
};

export const dashboardService = {
  getStats: () => api.get('/dashboard/stats'),
};

export const complaintService = {
  getAll: () => api.get('/complaints'),
  create: (data) => api.post('/complaints', data),
  assign: (id, techId) => api.put(`/complaints/${id}/assign/${techId}`),
  updateStatus: (id, status) => api.put(`/complaints/${id}/status?status=${status}`),
  rate: (id, rating, feedback) => api.put(`/complaints/${id}/rate?rating=${rating}&feedback=${feedback}`),
};

export const categoryService = {
  getAll: () => api.get('/categories'),
  create: (data) => api.post('/categories', data),
};

export const userService = {
  getAll: () => api.get('/users'),
  getByRole: (role) => api.get(`/users/role/${role}`),
  verify: (id) => api.put(`/users/${id}/verify`),
  toggleStatus: (id) => api.put(`/users/${id}/toggle-status`),
};
