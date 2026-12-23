<script setup>
import ProductImage from './ProductImage.vue'
import { useCurrency } from '../composables/useCurrency'
import { productCategory, productColor, finishClass } from '../utils/catalog'
defineProps({ product: { type: Object, required: true } })
const emit = defineEmits(['add'])
const { money } = useCurrency()
</script>
<template>
  <article class="product-card" :class="{ soldout: !product.stock }">
    <RouterLink :to="{ name: 'product-details', params: { id: product.id } }" class="product-link">
      <ProductImage :product="product" :title="$productName(product.title)" />
      <h3>{{ $productName(product.title) }}</h3>
      <p class="product-facts">
        <i
          v-if="productColor(product)"
          class="finish-dot"
          :class="finishClass(productColor(product))"
        ></i>
        {{ $t(productColor(product) || productCategory(product)) }}
      </p>
    </RouterLink>
    <div class="product-buy">
      <div>
        <strong :class="{ 'no-price': product.price == null }">{{ money(product.price) }}</strong>
        <span>
          {{
            product.stock ? `${$t('In stock')}: ${product.stock} ${$t('pcs')}` : $t('Out of stock')
          }}
        </span>
      </div>
      <slot name="actions" :product="product">
        <a
          v-if="product.orderable === false && product.stock"
          href="https://wa.me/77087651315"
          target="_blank"
          rel="noopener noreferrer"
          class="outline-link"
        >
          {{ $t('Contact store') }}
        </a>
        <a-button v-else-if="product.stock" type="primary" @click="emit('add', product)">
          {{ $t('Add to cart') }}
        </a-button>
      </slot>
    </div>
  </article>
</template>
