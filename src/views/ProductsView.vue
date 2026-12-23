<script setup>
import { onMounted, computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useProductStore } from '../store/products'
import { useCartStore } from '../store/cart'
import { useCatalog } from '../composables/useCatalog'
import { useRequest } from '../composables/useRequest'
import SectionHeading from '../components/SectionHeading.vue'
import RequestState from '../components/RequestState.vue'
import ProductCard from '../components/ProductCard.vue'
import { message } from 'ant-design-vue'
import { categories, colors, finishClass } from '../utils/catalog'
import { t, itemCount } from '../utils/i18n'
const store = useProductStore(),
  cart = useCartStore(),
  route = useRoute()
const { loading, error, run } = useRequest()
const { reset, search, category, color, inStock, sort, page, totalPages, filtered, visible } =
  useCatalog(computed(() => store.items))
watch(
  () => route.query.category,
  (c) => (category.value = categories.includes(c) ? c : 'All'),
  { immediate: true },
)
watch(
  () => route.query.color,
  (c) => (color.value = colors.some((x) => x.key === c) ? c : 'All'),
  { immediate: true },
)
const live = computed(() => store.items.some((p) => p.source === 'paloma'))
const load = () => run(() => store.fetch())
onMounted(load)
function add(p) {
  cart.add(p)
  message.success(t('Added to bag'))
}
function turnPage(step) {
  page.value += step
  window.scrollTo({ top: 0 })
}
</script>
<template>
  <div class="container section">
    <SectionHeading
      :title="$t('The collection')"
      :description="$t('Explore our kitchen and bathroom fittings.')"
    />
    <div class="catalog-layout">
      <aside class="catalog-sidebar">
        <h2>{{ $t('Category') }}</h2>
        <div class="filter-list">
          <button
            v-for="c in categories"
            :key="c"
            :aria-pressed="category === c"
            :class="{ active: category === c }"
            @click="category = c"
          >
            {{ $t(c) }}
          </button>
        </div>
        <h2>{{ $t('Color') }}</h2>
        <div class="filter-list">
          <button
            :aria-pressed="color === 'All'"
            :class="{ active: color === 'All' }"
            @click="color = 'All'"
          >
            {{ $t('All colors') }}
          </button>
          <button
            v-for="c in colors"
            :key="c.key"
            :aria-pressed="color === c.key"
            :class="{ active: color === c.key }"
            @click="color = c.key"
          >
            <i class="finish-dot" :class="finishClass(c.key)"></i>
            {{ $t(c.key) }}
          </button>
        </div>
        <label class="stock-toggle">
          <input v-model="inStock" type="checkbox" />
          {{ $t('In stock only') }}
        </label>
      </aside>
      <div>
        <div class="catalog-controls">
          <a-input-search
            v-model:value="search"
            :placeholder="$t('Search products')"
            :aria-label="$t('Search products')"
            allow-clear
          />
          <a-select
            v-model:value="sort"
            :aria-label="$t('Sort')"
            :options="[
              { value: 'featured', label: $t('Featured') },
              { value: 'price-low', label: $t('Price: low to high') },
              { value: 'price-high', label: $t('Price: high to low') },
            ]"
          />
        </div>
        <RequestState :loading="loading" :error="error" @retry="load">
          <p class="catalog-status">
            <strong>{{ itemCount(filtered.length) }}</strong>
            <span v-if="live" class="live-stock">
              {{ $t('Stock from Paloma365, warehouse ATLANT -1') }}
            </span>
          </p>
          <template v-if="visible.length">
            <div class="product-grid">
              <ProductCard v-for="p in visible" :key="p.id" :product="p" @add="add" />
            </div>
            <p class="photo-note">{{ $t('Photos show the category, not the exact model.') }}</p>
          </template>
          <a-empty v-else :description="$t('No matching products')">
            <a-button @click="reset">{{ $t('Reset filters') }}</a-button>
          </a-empty>
          <div v-if="totalPages > 1" class="pager">
            <a-button :disabled="page === 1" @click="turnPage(-1)">{{ $t('Previous') }}</a-button>
            <span>{{ page }} / {{ totalPages }}</span>
            <a-button :disabled="page === totalPages" @click="turnPage(1)">
              {{ $t('Next') }}
            </a-button>
          </div>
        </RequestState>
      </div>
    </div>
  </div>
</template>
