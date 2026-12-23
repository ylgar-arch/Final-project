<script setup>
import { computed } from 'vue'
import { colors, finishClass, productColor } from '../utils/catalog'
import { itemCount } from '../utils/i18n'
const props = defineProps({ products: { type: Array, required: true } })
const counts = computed(() => {
  const result = {}
  for (const product of props.products) {
    const color = productColor(product)
    if (color) result[color] = (result[color] || 0) + 1
  }
  return result
})
</script>
<template>
  <div class="finish-bar">
    <RouterLink
      v-for="c in colors"
      :key="c.key"
      :to="{ name: 'products', query: { color: c.key } }"
      :class="finishClass(c.key)"
    >
      <strong>{{ $t(c.key) }}</strong>
      <span v-if="counts[c.key]">{{ itemCount(counts[c.key]) }}</span>
    </RouterLink>
  </div>
</template>
