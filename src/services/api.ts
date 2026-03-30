import axios from 'axios'

const api = axios.create({
  baseURL: 'http://localhost:8080',
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      const requestUrl: string = err.config?.url || ''
      const isAuthRequest =
        requestUrl.includes('/auth/login') ||
        requestUrl.includes('/auth/register') ||
        requestUrl.includes('/auth/forgot-password') ||
        requestUrl.includes('/auth/reset-password')

      if (!isAuthRequest && localStorage.getItem('token')) {
        localStorage.removeItem('token')
        window.location.href = '/login'
      }
    }
    return Promise.reject(err)
  }
)

export default api

// ─── Auth ────────────────────────────────────────────────────────────────────
export const authApi = {
  me: () => api.get('/auth/me'),
  login: (data: { email: string; password: string }) => api.post('/auth/login', data),
  register: (data: { email: string; password: string; first_name: string; last_name: string }) => api.post('/auth/register', data),
  forgotPassword: (email: string) => api.post('/auth/forgot-password', { email }),
  resetPassword: (data: { token: string; new_password: string }) => api.post('/auth/reset-password', data),
}

// ─── Books ───────────────────────────────────────────────────────────────────
export const bookApi = {
  findAll: () => api.get('/books'),
  findOne: (id: number) => api.get(`/books/${id}`),
  getReviews: (id: number) => api.get(`/books/${id}/reviews`),
  getReviewSummary: (id: number) => api.get(`/books/${id}/review-summary`),
  create: (data: unknown) => api.post('/books', data),
  update: (id: number, data: unknown) => api.patch(`/books/${id}`, data),
  remove: (id: number) => api.delete(`/books/${id}`),
  createReview: (id: number, data: { rating: number; comment?: string }) => api.post(`/books/${id}/reviews`, data),
}

// ─── Categories ──────────────────────────────────────────────────────────────
export const categoryApi = {
  findAll: () => api.get('/categories'),
  findOne: (id: number) => api.get(`/categories/${id}`),
  create: (data: { name: string }) => api.post('/categories', data),
  update: (id: number, data: { name?: string }) => api.patch(`/categories/${id}`, data),
  remove: (id: number) => api.delete(`/categories/${id}`),
}

// ─── Cart ────────────────────────────────────────────────────────────────────
export const cartApi = {
  getMyCart: () => api.get('/carts/me'),
  addItem: (data: { book_id: number; quantity: number }) => api.post('/carts/items', data),
  updateItem: (id: number, data: { quantity: number }) => api.patch(`/carts/items/${id}`, data),
  removeItem: (id: number) => api.delete(`/carts/items/${id}`),
  clearCart: () => api.delete('/carts/me/clear'),
}

// ─── Orders ──────────────────────────────────────────────────────────────────
export const orderApi = {
  checkout: (data: unknown) => api.post('/orders/checkout', data),
  getMyOrders: () => api.get('/orders/me'),
  getMyOrderById: (id: number) => api.get(`/orders/me/${id}`),
}

// ─── Admin Orders ─────────────────────────────────────────────────────────────
export const adminApi = {
  getDashboardSummary: () => api.get('/admin/dashboard/summary'),
  getOrders: (status?: string) => api.get('/admin/orders', { params: status ? { status } : {} }),
  getOrderById: (id: number) => api.get(`/admin/orders/${id}`),
  updateOrderStatus: (id: number, status: string) => api.patch(`/orders/${id}/status`, { status }),
  confirmOrder: (id: number) => api.patch(`/orders/${id}/confirm`),
}

// ─── Users (admin) ───────────────────────────────────────────────────────────
export const userApi = {
  findAll: () => api.get('/users'),
  findOne: (id: number) => api.get(`/users/${id}`),
  create: (data: unknown) => api.post('/users', data),
  update: (id: number, data: unknown) => api.patch(`/users/${id}`, data),
  remove: (id: number) => api.delete(`/users/${id}`),
}

// ─── Discounts ───────────────────────────────────────────────────────────────
export const discountApi = {
  findAll: () => api.get('/discounts'),
  findByCode: (code: string) => api.get(`/discounts/code/${code}`),
  create: (data: unknown) => api.post('/discounts', data),
  update: (id: number, data: unknown) => api.patch(`/discounts/${id}`, data),
  remove: (id: number) => api.delete(`/discounts/${id}`),
}

// ─── Addresses ───────────────────────────────────────────────────────────────
export const addressApi = {
  getMyAddresses: () => api.get('/addresses/me'),
  create: (data: unknown) => api.post('/addresses/me', data),
  update: (id: number, data: unknown) => api.patch(`/addresses/me/${id}`, data),
  setDefault: (id: number) => api.patch(`/addresses/me/${id}/default`),
  remove: (id: number) => api.delete(`/addresses/me/${id}`),
}

// ─── Seller Requests ─────────────────────────────────────────────────────────
export const sellerRequestApi = {
  getAdminList: (status?: string) => api.get('/seller-requests/admin', { params: status ? { status } : {} }),
  getAdminDetail: (id: number) => api.get(`/seller-requests/admin/${id}`),
  getMyStatus: () => api.get('/seller-requests/me/status'),
  create: (data: unknown) => api.post('/seller-requests', data),
  approve: (id: number) => api.patch(`/seller-requests/${id}/approve`),
  reject: (id: number, reason: string) => api.patch(`/seller-requests/${id}/reject`, { reason }),
}

// ─── Shops ───────────────────────────────────────────────────────────────────
export const shopApi = {
  getShop: (userId: number) => api.get(`/shops/${userId}`),
  getShopBooks: (userId: number, page = 1, limit = 12) =>
    api.get(`/shops/${userId}/books`, { params: { page, limit } }),
  getMyShop: () => api.get('/shops/me'),
  updateMyShop: (data: unknown) => api.patch('/shops/me', data),
}
