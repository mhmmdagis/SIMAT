import axios from 'axios'
import { clearAuth, getAuth } from './auth'
import { getTenantSubdomain } from './tenant'

const baseURL = import.meta.env.VITE_API_BASE_URL ?? 'http://127.0.0.1:8000/api/v1'

export const api = axios.create({
  baseURL,
  headers: {
    Accept: 'application/json',
  },
})

api.interceptors.request.use((config) => {
  const auth = getAuth()
  if (auth?.token) {
    config.headers.Authorization = `Bearer ${auth.token}`
  }

  config.headers['X-Tenant-Subdomain'] = getTenantSubdomain()

  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401) {
      clearAuth()
    }

    return Promise.reject(error)
  },
)
