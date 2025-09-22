import axios from 'axios'
import toast from 'react-hot-toast'

// Create axios instance
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
  withCredentials: true,
  timeout: 10000,
})

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // Add any auth headers here if needed
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor
api.interceptors.response.use(
  (response) => {
    return response
  },
  (error) => {
    // Handle common errors
    if (error.response?.status === 401) {
      // Unauthorized - redirect to login or show error
      toast.error('Authentication required')
    } else if (error.response?.status === 403) {
      // Forbidden
      toast.error('Access denied')
    } else if (error.response?.status === 404) {
      // Not found
      toast.error('Resource not found')
    } else if (error.response?.status >= 500) {
      // Server error
      toast.error('Server error. Please try again later.')
    } else if (error.code === 'ECONNABORTED') {
      // Timeout
      toast.error('Request timeout. Please try again.')
    } else if (!error.response) {
      // Network error
      toast.error('Network error. Please check your connection.')
    }

    return Promise.reject(error)
  }
)

// API endpoints
export const endpoints = {
  auth: {
    login: '/auth/admin/login',
    logout: '/auth/logout',
    me: '/auth/me',
  },
  sessions: {
    create: '/sessions',
    get: (key: string) => `/sessions/${key}`,
    join: (key: string) => `/sessions/${key}/join`,
    leaderboard: (key: string) => `/sessions/${key}/leaderboard`,
    settings: (key: string) => `/sessions/${key}/settings`,
  },
  questions: {
    list: '/questions',
    get: (id: string) => `/questions/${id}`,
    create: '/questions',
    update: (id: string) => `/questions/${id}`,
    delete: (id: string) => `/questions/${id}`,
    uploadImage: (id: string) => `/questions/${id}/image`,
  },
  export: {
    csv: (key: string) => `/export/${key}/csv`,
    json: (key: string) => `/export/${key}/json`,
  },
} as const

// Helper functions for common API calls
export const apiHelpers = {
  // Auth
  login: (adminPassword: string) => 
    api.post(endpoints.auth.login, { adminPassword }),
  
  logout: () => 
    api.post(endpoints.auth.logout),
  
  getCurrentUser: () => 
    api.get(endpoints.auth.me),

  // Sessions
  createSession: (key?: string, settings?: any) => 
    api.post(endpoints.sessions.create, { key, settings }),
  
  getSession: (key: string) => 
    api.get(endpoints.sessions.get(key)),
  
  joinSession: (key: string, nickname: string) => 
    api.post(endpoints.sessions.join(key), { nickname }),
  
  getLeaderboard: (key: string) => 
    api.get(endpoints.sessions.leaderboard(key)),
  
  updateSessionSettings: (key: string, settings: any) => 
    api.put(endpoints.sessions.settings(key), { settings }),

  // Questions
  getQuestions: (params?: any) => 
    api.get(endpoints.questions.list, { params }),
  
  getQuestion: (id: string) => 
    api.get(endpoints.questions.get(id)),
  
  createQuestion: (data: FormData) => 
    api.post(endpoints.questions.create, data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  
  updateQuestion: (id: string, data: any) => 
    api.put(endpoints.questions.update(id), data),
  
  deleteQuestion: (id: string) => 
    api.delete(endpoints.questions.delete(id)),
  
  uploadQuestionImage: (id: string, data: FormData) => 
    api.post(endpoints.questions.uploadImage(id), data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  // Export
  exportCSV: (key: string) => 
    api.get(endpoints.export.csv(key), { responseType: 'blob' }),
  
  exportJSON: (key: string) => 
    api.get(endpoints.export.json(key)),
}
