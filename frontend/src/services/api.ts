import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // If 401 and not already retried
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refresh_token');
        if (!refreshToken) {
          // No refresh token, logout
          localStorage.removeItem('access_token');
          localStorage.removeItem('refresh_token');
          localStorage.removeItem('user');
          window.location.href = '/login';
          return Promise.reject(error);
        }

        const response = await axios.post(`${API_BASE_URL}/auth/refresh/`, {
          refresh: refreshToken,
        });

        const { access, refresh } = response.data.data;
        localStorage.setItem('access_token', access);
        localStorage.setItem('refresh_token', refresh);

        // Retry original request
        originalRequest.headers.Authorization = `Bearer ${access}`;
        return api(originalRequest);
      } catch (refreshError) {
        // Refresh failed, logout
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('user');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default api;

// Auth API
export const authAPI = {
  login: (email: string, password: string) =>
    api.post('/auth/login/', { email, password }),

  register: (data: any) =>
    api.post('/auth/register/', data),

  logout: () => {
    const refresh = localStorage.getItem('refresh_token');
    return api.post('/auth/logout/', { refresh });
  },

  getProfile: () =>
    api.get('/auth/profile/'),

  updateProfile: (data: any) =>
    api.put('/auth/profile/update/', data),

  changePassword: (data: any) =>
    api.post('/auth/password/change/', data),

  refreshToken: (refresh: string) =>
    api.post('/auth/refresh/', { refresh }),
};

// Products API
export const productAPI = {
  getProducts: (params?: any) =>
    api.get('/products/', { params }),

  getProductBySlug: (slug: string) =>
    api.get(`/products/slug/${slug}/`),

  getProductStats: () =>
    api.get('/products/stats/'),
};

// Admin Products API
export const adminProductAPI = {
  getAllProducts: (params?: any) =>
    api.get('/products/admin/all/', { params }),

  createProduct: (data: any) =>
    api.post('/products/admin/create/', data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  updateProduct: (id: number, data: any) =>
    api.put(`/products/admin/${id}/update/`, data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  deleteProduct: (id: number) =>
    api.delete(`/products/admin/${id}/delete/`),
};

// Categories API
export const categoryAPI = {
  getCategories: () =>
    api.get('/categories/'),

  getCategoryBySlug: (slug: string) =>
    api.get(`/categories/slug/${slug}/`),
};

// Admin Categories API
export const adminCategoryAPI = {
  createCategory: (data: any) =>
    api.post('/categories/', data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  updateCategory: (id: number, data: any) =>
    api.put(`/categories/${id}/`, data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  deleteCategory: (id: number) =>
    api.delete(`/categories/${id}/`),
};

// Cart API
export const cartAPI = {
  getCart: () =>
    api.get('/cart/'),

  addToCart: (product_id: number, quantity: number = 1) =>
    api.post('/cart/add/', { product_id, quantity }),

  updateCartItem: (item_id: number, quantity: number) =>
    api.put(`/cart/update/${item_id}/`, { quantity }),

  removeFromCart: (item_id: number) =>
    api.delete(`/cart/remove/${item_id}/`),

  clearCart: () =>
    api.delete('/cart/clear/'),

  getCartCount: () =>
    api.get('/cart/count/'),
};

// Orders API
export const orderAPI = {
  getOrders: (params?: any) =>
    api.get('/orders/', { params }),

  getOrder: (id: number) =>
    api.get(`/orders/${id}/`),

  createOrder: (data: any) =>
    api.post('/orders/create/', data),

  cancelOrder: (id: number) =>
    api.post(`/orders/${id}/cancel/`),
};

// Admin Orders API
export const adminOrderAPI = {
  updateStatus: (id: number, data: any) =>
    api.put(`/orders/${id}/status/`, data),

  getStats: () =>
    api.get('/orders/stats/dashboard/'),
};

// Payments API
export const paymentAPI = {
  createPayment: (data: any) =>
    api.post('/payments/create/', data),

  processPayment: (data: any) =>
    api.post('/payments/process/', data),

  getPayment: (id: number) =>
    api.get(`/payments/${id}/`),

  getPaymentByOrder: (orderId: number) =>
    api.get(`/payments/order/${orderId}/`),
};

// Admin API
export const adminAPI = {
  getDashboardStats: () =>
    api.get('/auth/dashboard/stats/'),

  getUsers: (params?: any) =>
    api.get('/auth/users/', { params }),

  getUser: (id: number) =>
    api.get(`/auth/users/${id}/`),

  updateUser: (id: number, data: any) =>
    api.put(`/auth/users/${id}/`, data),

  deleteUser: (id: number) =>
    api.delete(`/auth/users/${id}/`),

  getPaymentStats: () =>
    api.get('/payments/stats/dashboard/'),

  getAllPayments: (params?: any) =>
    api.get('/payments/admin/all/', { params }),
};
