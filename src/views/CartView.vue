<script setup>
import { t, itemCount } from '../utils/i18n'
import { ref, onMounted, computed } from 'vue'
import { normalizePhone } from '../../shared/phone.js'
import { useCartStore } from '../store/cart'
import { useAuthStore } from '../store/auth'
import { useRouter } from 'vue-router'
import { useCurrency } from '../composables/useCurrency'
import { useRequest } from '../composables/useRequest'
import api from '../actions/api'
import SectionHeading from '../components/SectionHeading.vue'
import ProductImage from '../components/ProductImage.vue'
import { message } from 'ant-design-vue'
const cart = useCartStore(),
  auth = useAuthStore(),
  router = useRouter(),
  { money } = useCurrency(),
  { loading, error, run } = useRequest()
const config = ref(null),
  configRequest = useRequest()
const phone = ref(''),
  phoneTouched = ref(false)
const validPhone = computed(() => normalizePhone(phone.value))
onMounted(() =>
  configRequest.run(async () => {
    const { data } = await api.get('/checkout/config')
    config.value = data
  }),
)
async function checkout() {
  if (config.value?.checkoutEnabled === false) return
  if (!auth.isLoggedIn) {
    router.push({ name: 'login', query: { redirect: '/cart' } })
    return
  }
  phoneTouched.value = true
  if (!validPhone.value) return
  const result = await run(async () => {
    const { data } = await api.post('/orders', {
      phone: validPhone.value,
      items: cart.items.map(({ id, quantity, source }) => ({ id, quantity, source })),
    })
    return data
  })
  if (result) {
    cart.clear()
    message.success(
      t(
        result.payment_method === 'kaspi'
          ? 'Order reserved. Complete payment in Orders.'
          : result.status === 'Awaiting review'
            ? 'Order submitted for review.'
            : 'Order placed',
      ),
    )
    router.push('/orders')
  }
}
</script>
<template>
  <div class="container section">
    <SectionHeading :title="$t('Shopping cart')" :description="itemCount(cart.count)" />
    <a-empty v-if="!cart.items.length" :description="$t('Your cart is empty')">
      <RouterLink to="/products" class="primary-link">{{ $t('Shop collection') }}</RouterLink>
    </a-empty>
    <div v-else class="cart-layout">
      <div class="panel">
        <div v-for="p in cart.items" :key="p.id" class="cart-row">
          <ProductImage :product="p" :title="$productName(p.title)" />
          <div>
            <RouterLink :to="'/products/' + p.id">
              <strong>{{ $productName(p.title) }}</strong>
            </RouterLink>
            <p>{{ money(p.price) }}</p>
            <a-input-number
              :value="p.quantity"
              :min="1"
              :max="p.stock"
              :precision="0"
              @change="cart.quantity(p.id, $event)"
            />
          </div>
          <div class="cart-row-end">
            <strong>{{ money(p.price * p.quantity) }}</strong>
            <a-button type="link" danger @click="cart.remove(p.id)">{{ $t('Remove') }}</a-button>
          </div>
        </div>
      </div>
      <aside class="panel summary">
        <h2>{{ $t('Order summary') }}</h2>
        <div>
          <span>{{ $t('Subtotal') }}</span>
          <strong>{{ money(cart.total) }}</strong>
        </div>
        <a-alert
          v-if="config?.inventorySource === 'paloma' && config.checkoutEnabled === false"
          type="info"
          :message="$t('Live catalog mode: checkout is currently paused.')"
        />
        <p v-else-if="config" class="muted">
          {{
            $t(
              config.kaspiEnabled
                ? 'Kaspi Pay: reserve your order and pay using the QR or link. Payment is verified manually.'
                : 'No online payment will be collected.',
            )
          }}
        </p>
        <a-alert
          v-if="configRequest.error.value"
          type="error"
          :message="$t(configRequest.error.value)"
        />
        <a-alert v-if="error" type="error" :message="$t(error)" show-icon />
        <a-alert
          v-if="auth.isAdmin"
          type="info"
          :message="$t('Sign in as a customer to place orders.')"
        />
        <form class="checkout-contact" @submit.prevent="checkout" novalidate>
          <section v-if="auth.isLoggedIn && !auth.isAdmin" class="contact-field">
            <h3>{{ $t('Contact details') }}</h3>
            <label for="checkout-phone">
              {{ $t('Contact phone') }}
              <span class="required-star" aria-hidden="true">*</span>
            </label>
            <a-input
              id="checkout-phone"
              v-model:value="phone"
              type="tel"
              autocomplete="tel"
              inputmode="tel"
              placeholder="+7 (___) ___-__-__"
              :maxlength="40"
              :status="phoneTouched && !validPhone ? 'error' : undefined"
              :aria-invalid="phoneTouched && !validPhone"
              aria-required="true"
              aria-describedby="checkout-phone-hint"
              @blur="phoneTouched = true"
            />
            <p id="checkout-phone-hint" :class="{ 'contact-error': phoneTouched && !validPhone }">
              {{
                phoneTouched && !validPhone
                  ? $t('Enter a valid contact phone number')
                  : $t('We will use your phone to contact you about this order.')
              }}
            </p>
          </section>
          <a-button
            block
            size="large"
            type="primary"
            html-type="submit"
            :loading="loading"
            :disabled="auth.isAdmin || !config || config.checkoutEnabled === false"
          >
            {{
              $t(
                !auth.isLoggedIn
                  ? 'Sign in to order'
                  : config?.kaspiEnabled
                    ? 'Continue to Kaspi payment'
                    : 'Place order',
              )
            }}
          </a-button>
        </form>
      </aside>
    </div>
  </div>
</template>
