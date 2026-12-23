import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../store/auth'
const router = createRouter({
  history: createWebHistory(),
  scrollBehavior: () => ({ top: 0 }),
  routes: [
    { path: '/', name: 'home', component: () => import('../views/HomeView.vue') },
    { path: '/products', name: 'products', component: () => import('../views/ProductsView.vue') },
    {
      path: '/products/:id',
      name: 'product-details',
      component: () => import('../views/ProductDetailsView.vue'),
    },
    { path: '/cart', name: 'cart', component: () => import('../views/CartView.vue') },
    { path: '/login', name: 'login', component: () => import('../views/LoginView.vue') },
    { path: '/register', name: 'register', component: () => import('../views/RegisterView.vue') },
    {
      path: '/profile',
      name: 'profile',
      component: () => import('../views/ProfileView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/orders',
      name: 'orders',
      component: () => import('../views/OrdersView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/admin',
      name: 'admin',
      component: () => import('../views/AdminView.vue'),
      meta: { requiresAuth: true, role: 'admin' },
    },
    {
      path: '/admin/create',
      name: 'product-create',
      component: () => import('../views/CreateProductView.vue'),
      meta: { requiresAuth: true, role: 'admin' },
    },
    {
      path: '/admin/:id/edit',
      name: 'product-edit',
      component: () => import('../views/EditProductView.vue'),
      meta: { requiresAuth: true, role: 'admin' },
    },
    { path: '/about', name: 'about', component: () => import('../views/AboutView.vue') },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('../views/NotFoundView.vue'),
    },
  ],
})
router.beforeEach(async (to) => {
  const auth = useAuthStore()
  if (to.meta.requiresAuth) {
    try {
      await auth.restore()
    } catch {
      return { name: 'login', query: { redirect: to.fullPath } }
    }
    if (!auth.isLoggedIn) return { name: 'login', query: { redirect: to.fullPath } }
    if (to.meta.role && auth.user.role !== to.meta.role) return { name: 'home' }
  }
})
export default router
