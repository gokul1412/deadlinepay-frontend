import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'https://deadlinepay-backend.onrender.com/api',
});

// Attach token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 globally
API.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// Auth
export const authAPI = {
  register: (data) => API.post('/auth/register', data),
  login: (data) => API.post('/auth/login', data),
  getProfile: () => API.get('/auth/profile'),
};

// Dashboard
export const dashboardAPI = {
  getStats: () => API.get('/dashboard'),
};

// Deadlines
export const deadlineAPI = {
  getAll: (params) => API.get('/deadlines', { params }),
  getUpcoming: () => API.get('/deadlines/upcoming'),
  create: (data) => API.post('/deadlines', data),
  update: (id, data) => API.put(`/deadlines/${id}`, data),
  markPaid: (id, data) => API.patch(`/deadlines/${id}/pay`, data),
  delete: (id) => API.delete(`/deadlines/${id}`),
};

// Income
export const incomeAPI = {
  getAll: (params) => API.get('/income', { params }),
  getSummary: () => API.get('/income/summary'),
  add: (data) => API.post('/income', data),
  update: (id, data) => API.put(`/income/${id}`, data),
  delete: (id) => API.delete(`/income/${id}`),
};

// Invoices
export const invoiceAPI = {
  getAll: (params) => API.get('/invoices', { params }),
  create: (data) => API.post('/invoices', data),
  update: (id, data) => API.put(`/invoices/${id}`, data),
  markPaid: (id) => API.patch(`/invoices/${id}/pay`),
  delete: (id) => API.delete(`/invoices/${id}`),
};

// Loans
export const loanAPI = {
  getAll: () => API.get('/loans'),
  create: (data) => API.post('/loans', data),
  payEMI: (id, data) => API.patch(`/loans/${id}/pay-emi`, data),
  delete: (id) => API.delete(`/loans/${id}`),
};

export default API;
