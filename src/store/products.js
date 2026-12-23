import { defineStore } from 'pinia'
import api from '../actions/api'
export const useProductStore = defineStore('products', {
  state: () => ({ items: [], loaded: false }),
  getters: { byId: (state) => (id) => state.items.find((p) => p.id === Number(id)) },
  actions: {
    async fetch() {
      const { data } = await api.get('/products')
      this.items = data
      this.loaded = true
      return data
    },
    async get(id) {
      const { data } = await api.get('/products/' + id)
      return data
    },
    async create(product) {
      const { data } = await api.post('/products', product)
      this.items.unshift(data)
      return data
    },
    async update(id, product) {
      const { data } = await api.put('/products/' + id, product)
      this.items = this.items.map((p) => (p.id === data.id ? data : p))
      return data
    },
    async remove(id) {
      await api.delete('/products/' + id)
      this.items = this.items.filter((p) => p.id !== id)
    },
  },
})
