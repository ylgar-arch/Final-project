<script setup>
import { onMounted, computed } from 'vue'
import { useProductStore } from '../store/products'
import { useCartStore } from '../store/cart'
import { useRequest } from '../composables/useRequest'
import ProductCard from '../components/ProductCard.vue'
import FinishBar from '../components/FinishBar.vue'
import ContactPanel from '../components/ContactPanel.vue'
import RequestState from '../components/RequestState.vue'
import { message } from 'ant-design-vue'
import { t } from '../utils/i18n'
import { categories, categoryPhotos, photoFor, productCategory } from '../utils/catalog'
const products = useProductStore()
const cart = useCartStore()
const { loading, error, run } = useRequest()
const shownCategories = categories.filter((c) => c !== 'All' && c !== 'Accessories')
// One product from each category first, so a large Paloma catalog does not fill the row with one type.
const featured = computed(() => {
  const available = products.items.filter((p) => p.stock > 0 && photoFor(p))
  const seen = new Set()
  const first = available.filter((p) => {
    const category = productCategory(p)
    return !seen.has(category) && seen.add(category)
  })
  return [...first, ...available.filter((p) => !first.includes(p))].slice(0, 4)
})
const load = () => run(() => products.fetch())
onMounted(load)
function add(p) {
  cart.add(p)
  message.success(t('Added to bag'))
}
</script>
<template>
  <div>
    <section class="hero">
      <img class="hero-photo" src="/images/brand/kitchen-3.jpg" alt="" fetchpriority="high" />
      <div class="container hero-content">
        <h1>{{ $t('Hero title') }}</h1>
        <p>{{ $t('Hero description') }}</p>
        <div class="hero-buttons">
          <RouterLink to="/products" class="primary-link">
            {{ $t('Explore collection') }}
          </RouterLink>
          <a
            href="https://wa.me/77087651315"
            class="outline-link"
            target="_blank"
            rel="noopener noreferrer"
          >
            WhatsApp
          </a>
        </div>
      </div>
    </section>

    <section class="finishes">
      <div class="container finishes-heading">
        <h2>{{ $t('Choose a finish') }}</h2>
        <p>{{ $t('Finish note') }}</p>
      </div>
      <FinishBar :products="products.items" />
    </section>

    <section class="container section">
      <div class="section-heading">
        <h2>{{ $t('Shop by category') }}</h2>
      </div>
      <div class="category-grid">
        <RouterLink
          v-for="c in shownCategories"
          :key="c"
          :to="{ name: 'products', query: { category: c } }"
          class="category-card"
        >
          <img :src="'/images/brand/' + categoryPhotos[c]" alt="" loading="lazy" />
          <span>{{ $t(c) }}</span>
        </RouterLink>
      </div>
    </section>

    <section class="container section">
      <div class="section-heading">
        <h2>{{ $t('Our essentials') }}</h2>
        <RouterLink to="/products" class="text-link">{{ $t('View all products') }}</RouterLink>
      </div>
      <RequestState :loading="loading" :error="error" @retry="load">
        <div class="product-grid">
          <ProductCard v-for="p in featured" :key="p.id" :product="p" @add="add" />
        </div>
        <a-empty v-if="!featured.length" :description="$t('No matching products')" />
        <p class="photo-note">{{ $t('Photos show the category, not the exact model.') }}</p>
      </RequestState>
    </section>

    <section class="measure">
      <div class="container measure-inner">
        <img class="measure-photo" src="/images/brand/kitchen-4.jpg" alt="" loading="lazy" />
        <div class="measure-copy">
          <h2>{{ $t('Measure before you buy') }}</h2>
          <p>{{ $t('Measure note') }}</p>
          <dl>
            <div>
              <dt>{{ $t('Total height') }}</dt>
              <dd>440 {{ $t('mm') }}</dd>
            </div>
            <div>
              <dt>{{ $t('Spout reach') }}</dt>
              <dd>235 {{ $t('mm') }}</dd>
            </div>
            <div>
              <dt>{{ $t('Clearance under spout') }}</dt>
              <dd>180 {{ $t('mm') }}</dd>
            </div>
          </dl>
        </div>
        <img
          class="measure-drawing"
          src="/images/brand/kitchen-2.jpg"
          alt="440 × 235 × 180"
          loading="lazy"
        />
      </div>
    </section>

    <section class="container section">
      <ul class="benefits">
        <li>{{ $t('Established 2016') }}</li>
        <li>{{ $t('Wholesale and retail') }}</li>
        <li>{{ $t('Delivery nationwide') }}</li>
      </ul>
      <ContactPanel />
    </section>
  </div>
</template>
