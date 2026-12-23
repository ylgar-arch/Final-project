import { defineStore } from 'pinia'
function stored() {
  try {
    return JSON.parse(localStorage.getItem('gramont-cart') || '[]')
  } catch {
    return []
  }
}
export const useCartStore = defineStore('cart', {
  state: () => ({ items: stored() }),
  getters: {
    count: (s) => s.items.reduce((n, p) => n + p.quantity, 0),
    total: (s) => s.items.reduce((n, p) => n + p.price * p.quantity, 0),
  },
  actions: {
    save() {
      localStorage.setItem('gramont-cart', JSON.stringify(this.items))
    },
    add(product) {
      if (product.orderable === false) return
      const existing = this.items.find((p) => p.id === product.id)
      if (existing) {
        existing.quantity = Math.min(existing.quantity + 1, product.stock)
      } else if (product.stock > 0) this.items.push({ ...product, quantity: 1 })
      this.save()
    },
    quantity(id, value) {
      const item = this.items.find((p) => p.id === id)
      if (item && Number.isInteger(value) && value > 0) item.quantity = Math.min(value, item.stock)
      this.save()
    },
    remove(id) {
      this.items = this.items.filter((p) => p.id !== id)
      this.save()
    },
    clear() {
      this.items = []
      this.save()
    },
  },
})
