import axios from 'axios'

const baseURL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000/api'

export const apiClient = axios.create({
  baseURL,
  timeout: 10000,
  validateStatus: (status) => status < 500 || status === 503,
})
