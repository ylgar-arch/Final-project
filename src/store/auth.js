import { defineStore } from 'pinia'
import api from '../actions/api'
export const useAuthStore = defineStore('auth', {
  state: () => ({ token: localStorage.getItem('gramont-token'), user: null, initialized: false }),
  getters: {
    isLoggedIn: (state) => !!state.token && !!state.user,
    isAdmin: (state) => state.user?.role === 'admin',
  },
  actions: {
    setSession({ token, user }) {
      this.token = token
      this.user = user
      localStorage.setItem('gramont-token', token)
      this.initialized = true
    },
    async login(data) {
      const { data: session } = await api.post('/login', data)
      this.setSession(session)
    },
    async register(data) {
      const { data: session } = await api.post('/register', data)
      this.setSession(session)
    },
    clear() {
      this.token = null
      this.user = null
      this.initialized = true
      localStorage.removeItem('gramont-token')
    },
    async restore() {
      if (this.initialized) return
      if (!this.token) {
        this.initialized = true
        return
      }
      try {
        const { data } = await api.get('/me')
        this.user = data
        this.initialized = true
      } catch (e) {
        if (e.response?.status === 401) this.clear()
        else throw e
      }
    },
    async logout() {
      if (this.token) await api.post('/logout')
      this.clear()
    },
  },
})
