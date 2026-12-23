import axios from 'axios'
const api = axios.create({ baseURL: '/api', timeout: 90000 })
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('gramont-token')
  if (token) config.headers.Authorization = 'Bearer ' + token
  return config
})
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !['/login', '/register'].includes(error.config?.url)) {
      window.dispatchEvent(new Event('gramont-session-expired'))
    }
    return Promise.reject(error)
  },
)
export const errorMessage = (error) =>
  error.response?.data?.message ||
  (error.code === 'ECONNABORTED' ? 'Request timed out. Try again.' : 'Connection error. Try again.')
export default api
