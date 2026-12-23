<script setup>
import { computed } from 'vue'
import { t } from '../utils/i18n'
import { useProductForm } from '../composables/useProductForm'
import ProductImage from './ProductImage.vue'
const props = defineProps({ initial: Object, loading: Boolean })
const emit = defineEmits(['save'])
const { form, rules } = useProductForm(props.initial)
const categories = computed(() =>
  ['Kitchen', 'Bathroom', 'Shower', 'Accessories', 'Towel', 'Drain'].map((v) => ({
    label: t(v),
    value: v,
  })),
)
</script>
<template>
  <a-form
    layout="vertical"
    :model="form"
    :rules="rules"
    @finish="emit('save', { ...form })"
    class="panel form-panel"
  >
    <a-form-item name="title" :label="$t('Product name')">
      <a-input v-model:value="form.title" />
    </a-form-item>
    <div class="field-grid">
      <a-form-item :label="$t('Category')" name="category">
        <a-select v-model:value="form.category" :options="categories" />
      </a-form-item>
      <a-form-item name="finish" :label="$t('Finish')">
        <a-input v-model:value="form.finish" />
      </a-form-item>
      <a-form-item name="price" :label="$t('Price (₸)')">
        <a-input-number v-model:value="form.price" :min="1" :precision="0" style="width: 100%" />
      </a-form-item>
      <a-form-item name="stock" :label="$t('Stock')">
        <a-input-number v-model:value="form.stock" :min="0" :precision="0" style="width: 100%" />
      </a-form-item>
    </div>
    <a-form-item name="description" :label="$t('Description')">
      <a-textarea v-model:value="form.description" :rows="4" />
    </a-form-item>
    <a-form-item :label="$t('Product photo')">
      <div class="photo-options">
        <button
          v-for="i in 6"
          :key="i"
          type="button"
          :aria-label="'Photo ' + i"
          :class="{ selected: form.image === i - 1 }"
          @click="form.image = i - 1"
        >
          <ProductImage :image="i - 1" />
        </button>
      </div>
    </a-form-item>
    <a-button type="primary" html-type="submit" size="large" :loading="loading">
      {{ $t('Save product') }}
    </a-button>
  </a-form>
</template>
