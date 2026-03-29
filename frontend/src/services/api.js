import axios from 'axios'

// Create axios instance with base configuration
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor to handle common errors
api.interceptors.response.use(
  (response) => {
    return response
  },
  (error) => {
    if (error.response?.status === 401) {
      // Unauthorized - token expired or invalid
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// Auth API
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => {
    // Use different endpoint based on role
    if (userData.role === 'hospital') {
      return api.post('/auth/register/hospital', userData)
    }
    if (userData.role === 'admin') {
      return api.post('/auth/register/admin', userData)
    }
    return api.post('/auth/register', userData)
  },
  registerAdmin: (userData) => api.post('/auth/register/admin', { ...userData, role: 'admin' }),
  registerDonor: (userData) => api.post('/auth/register', { ...userData, role: 'donor' }),
  registerHospital: (userData) => api.post('/auth/register/hospital', { ...userData, role: 'hospital' }),
  getProfile: () => api.get('/auth/profile'),
}

// Donor API
export const donorAPI = {
  getDashboard: () => api.get('/donor/dashboard'),
  getCamps: (params) => api.get('/camps', { params }),
  getCampDetails: (campId) => api.get(`/camps/${campId}`),
  getCampInventory: (params) => api.get('/camps/inventory', { params }),
  getCampStats: () => api.get('/camps/stats'),
  registerForCamp: (campId) => api.post('/donor/camps/register', { camp_id: campId }),
  getDonationHistory: (params) => api.get('/donor/donations', { params }),
  updateProfile: (data) => api.put('/donor/profile', data),
}

// Hospital API
export const hospitalAPI = {
  getDashboard: () => api.get('/hospital/dashboard'),
  getInventory: (params) => api.get('/hospital/inventory', { params }),
  createRequest: (data) => api.post('/hospital/requests', data),
  getRequestHistory: (params) => api.get('/hospital/requests', { params }),
  getRequestDetails: (requestId) => api.get(`/hospital/requests/${requestId}`),
  cancelRequest: (requestId) => api.put(`/hospital/requests/${requestId}/cancel`),
}

// Admin API
export const adminAPI = {
  getDashboard: () => api.get('/admin/dashboard'),
  getInviteCode: () => api.get('/admin/invite-code'),
  getDonors: (params) => api.get('/admin/donors', { params }),
  getHospitals: (params) => api.get('/admin/hospitals', { params }),
  getCamps: (params) => api.get('/admin/camps', { params }),
  createCamp: (data) => api.post('/admin/camps', data),
  getRequests: (params) => api.get('/admin/requests', { params }),
  approveRequest: (requestId, data) => api.put(`/admin/requests/${requestId}/approve`, data),
  rejectRequest: (requestId, data) => api.put(`/admin/requests/${requestId}/reject`, data),
  updateInventory: (data) => api.put('/admin/inventory', data),
}

// Camp API
export const campAPI = {
  getAllCamps: (params) => api.get('/camps', { params }),
  getCampDetails: (campId) => api.get(`/camps/${campId}`),
  getCampStats: () => api.get('/camps/stats'),
  updateCampStatus: (campId, status) => api.put(`/camps/${campId}/status`, { status }),
}

// Inventory API
export const inventoryAPI = {
  getInventory: (params = {}) => api.get('/inventory', { params }),
  getInventoryAlerts: () => api.get('/inventory/alerts'),
  getInventoryHistory: (params) => api.get('/inventory/history', { params }),
  recordDonation: (data) => api.post('/inventory/donations', data),
  fulfillRequest: (requestId) => api.put(`/inventory/requests/${requestId}/fulfill`),
}

// Public API
export const publicAPI = {
  getCamps: (params) => api.get('/camps', { params }),
  getInventory: () => api.get('/inventory'),
  getCampStats: () => api.get('/camps/stats'),
}

export default api
