<script setup>
import { computed } from 'vue'
import { photoFor } from '../utils/catalog'
const props = defineProps({
  image: { type: Number, default: null },
  product: Object,
  src: String,
  title: { type: String, default: 'Gramont' },
})
const demo = [
  'kitchen-1.jpg',
  'bathroom.jpg',
  'shower.jpg',
  'drain.jpg',
  'shower.jpg',
  'towel-crop.jpg',
]
const picture = computed(
  () =>
    props.src ||
    (props.product
      ? photoFor(props.product)
      : props.image !== null
        ? '/images/brand/' + demo[props.image]
        : null),
)
</script>
<template>
  <div class="product-image" :class="{ 'photo-unavailable': !picture }">
    <img
      v-if="picture"
      :class="{ fill: /kitchen|drain/.test(picture) }"
      :src="picture"
      :alt="title"
      loading="lazy"
    />
    <template v-else>
      <span>GRAMONT</span>
      <small>{{ $t('Photo unavailable') }}</small>
    </template>
  </div>
</template>
