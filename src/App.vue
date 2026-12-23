<script setup>
import { onMounted, onUnmounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from './store/auth'
import { useCartStore } from './store/cart'
import { useRequest } from './composables/useRequest'
import BrandMark from './components/BrandMark.vue'
import { ShoppingOutlined, UserOutlined, EnvironmentOutlined } from '@ant-design/icons-vue'
import { useLocale } from './utils/i18n'
import ru from 'ant-design-vue/es/locale/ru_RU'
import en from 'ant-design-vue/es/locale/en_US'
import kk from 'ant-design-vue/es/locale/kk_KZ'
const auth = useAuthStore(),
  cart = useCartStore(),
  router = useRouter(),
  { language, languages } = useLocale()
const antLocale = computed(() => ({ ru, kk, en })[language.value])
const { loading, error, run } = useRequest()
function expired() {
  auth.clear()
  if (router.currentRoute.value.meta.requiresAuth) router.push('/login')
}
onMounted(() => {
  window.addEventListener('gramont-session-expired', expired)
  run(() => auth.restore())
})
onUnmounted(() => window.removeEventListener('gramont-session-expired', expired))
async function logout() {
  await run(() => auth.logout())
  if (!error.value) router.push('/')
}
</script>
<template>
  <a-config-provider
    :locale="antLocale"
    :theme="{
      token: {
        colorPrimary: '#0f4a52',
        borderRadius: 4,
        fontFamily: '\'Golos Text Variable\', system-ui, sans-serif',
      },
    }"
  >
    <div class="app-shell">
      <header class="site-header">
        <div class="top-strip">
          <div class="container top-inner">
            <a
              href="https://2gis.kz/almaty/geo/70030077039604076/76.889508,43.283240"
              target="_blank"
              rel="noopener noreferrer"
            >
              <EnvironmentOutlined />
              {{ $t('Store address') }}
            </a>
            <div>
              <a href="https://wa.me/77087651315" target="_blank" rel="noopener noreferrer">
                +7 708 765 13 15
              </a>
              <span class="language-switch" role="group" :aria-label="$t('Language')">
                <button
                  v-for="l in languages"
                  :key="l.key"
                  :aria-pressed="language === l.key"
                  :class="{ active: language === l.key }"
                  @click="language = l.key"
                >
                  {{ l.label }}
                </button>
              </span>
            </div>
          </div>
        </div>
        <div class="nav container">
          <RouterLink to="/" aria-label="Gramont"><BrandMark /></RouterLink>
          <nav>
            <RouterLink to="/">{{ $t('Home') }}</RouterLink>
            <RouterLink to="/products">{{ $t('Shop') }}</RouterLink>
            <RouterLink to="/about">{{ $t('Contacts') }}</RouterLink>
            <RouterLink v-if="auth.isLoggedIn" to="/orders">{{ $t('Orders') }}</RouterLink>
            <RouterLink v-if="auth.isAdmin" to="/admin">{{ $t('Admin') }}</RouterLink>
          </nav>
          <div class="nav-tools">
            <RouterLink to="/cart" class="cart-link" :aria-label="$t('Shopping cart')">
              <ShoppingOutlined />
              <span class="cart-count">{{ cart.count }}</span>
            </RouterLink>
            <RouterLink :to="auth.isLoggedIn ? '/profile' : '/login'" class="account-link">
              <UserOutlined />
              <span>{{ auth.isLoggedIn ? auth.user.name : $t('Sign in') }}</span>
            </RouterLink>
            <button v-if="auth.isLoggedIn" class="link-button" :disabled="loading" @click="logout">
              {{ $t('Log out') }}
            </button>
          </div>
        </div>
      </header>
      <a-alert v-if="error" type="warning" :message="$t(error)" closable />
      <main class="main"><RouterView /></main>
      <footer>
        <div class="container footer-inner">
          <BrandMark />
          <div>
            <strong>{{ $t('Kitchen & bath') }}</strong>
            <p>{{ $t('Store address') }}</p>
          </div>
          <div>
            <RouterLink to="/products">{{ $t('Shop') }}</RouterLink>
            <RouterLink to="/about">{{ $t('Contacts') }}</RouterLink>
            <a href="https://wa.me/77087651315" target="_blank" rel="noopener noreferrer">
              WhatsApp
            </a>
            <a
              href="https://l.kaspi.kz/shop/AK3tvmUtTdW3gM1?sessionId=42ec6c40-4d85-455a-8e63-e60ba9fbe0661798059881"
              target="_blank"
              rel="noopener noreferrer"
            >
              {{ $t('Kaspi shop') }}
            </a>
          </div>
          <small>© 2026 Gramont</small>
        </div>
      </footer>
    </div>
  </a-config-provider>
</template>
