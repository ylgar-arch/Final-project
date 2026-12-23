<script setup>
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useProductStore } from '../store/products'
import { useCartStore } from '../store/cart'
import { useRequest } from '../composables/useRequest'
import { useCurrency } from '../composables/useCurrency'
import ProductImage from '../components/ProductImage.vue'
import RequestState from '../components/RequestState.vue'
import { message } from 'ant-design-vue'
import { t } from '../utils/i18n'
import { productCategory, productColor, finishClass } from '../utils/catalog'
const route = useRoute(),
  products = useProductStore(),
  cart = useCartStore(),
  product = ref(null)
const { loading, error, run } = useRequest(),
  { money } = useCurrency()
async function load() {
  product.value = null
  const data = await run(() => products.get(route.params.id))
  if (data) product.value = data
}
watch(() => route.params.id, load, { immediate: true })
function add() {
  cart.add(product.value)
  message.success(t('Added to bag'))
}
</script>
<template>
  <div class="container section">
    <RouterLink to="/products" class="text-link">{{ $t('Back to collection') }}</RouterLink>
    <RequestState :loading="loading" :error="error" @retry="load">
      <div v-if="product" class="detail-layout">
        <div>
          <ProductImage :product="product" :title="$productName(product.title)" />
          <p class="muted">{{ $t('Photo example') }}</p>
        </div>
        <div class="detail-info">
          <span class="detail-category">{{ $t(productCategory(product)) }}</span>
          <h1>{{ $productName(product.title) }}</h1>
          <div class="detail-price">{{ money(product.price) }}</div>
          <p v-if="product.source === 'paloma'">{{ product.description }}</p>
          <dl>
            <dt>{{ $t('Color') }}</dt>
            <dd class="product-facts">
              <i
                v-if="productColor(product)"
                class="finish-dot"
                :class="finishClass(productColor(product))"
              ></i>
              {{ productColor(product) ? $t(productColor(product)) : '—' }}
            </dd>
            <dt>{{ $t('Availability') }}</dt>
            <dd>
              {{
                product.stock
                  ? $t('In stock') + ': ' + product.stock + ' ' + $t('pcs')
                  : $t('Out of stock')
              }}
            </dd>
          </dl>
          <a
            class="primary-link"
            v-if="product.orderable === false && product.stock"
            href="https://wa.me/77087651315"
            target="_blank"
            rel="noopener noreferrer"
          >
            {{ $t('Contact store') }}
          </a>
          <a-button
            v-else
            type="primary"
            size="large"
            block
            :disabled="!product.stock"
            @click="add"
          >
            {{ $t('Add to cart') }}
          </a-button>
          <RouterLink to="/cart" class="text-link">{{ $t('View shopping cart →') }}</RouterLink>
          <p v-if="product.source === 'paloma'">
            {{
              $t('Live warehouse balance · ATLANT -1. Final availability is checked at checkout.')
            }}
          </p>
        </div>
      </div>
    </RequestState>
  </div>
</template>
