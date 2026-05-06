import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 15000,
})

// Request interceptor — attach JWT from Zustand persisted store
api.interceptors.request.use((config) => {
  const token = JSON.parse(localStorage.getItem('traveller-paradise-auth') || '{}')?.state?.token
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Response interceptor — redirect on 401
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('traveller-paradise-auth')
      window.location.href = '/admin/login'
    }
    return Promise.reject(err)
  }
)

export default api
