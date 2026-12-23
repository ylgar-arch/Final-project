<script setup>
import { t } from '../utils/i18n'
import { useRouter } from 'vue-router'
import { useProductStore } from '../store/products'
import { useRequest } from '../composables/useRequest'
import ProductForm from '../components/ProductForm.vue'
import SectionHeading from '../components/SectionHeading.vue'
import { message } from 'ant-design-vue'
const router = useRouter(),
  store = useProductStore(),
  { loading, error, run } = useRequest()
async function save(form) {
  const result = await run(() => store.create(form))
  if (result) {
    message.success(t('Product created'))
    router.push('/admin')
  }
}
</script>
<template>
  <div class="container section">
    <SectionHeading :title="$t('Add new product')" />
    <a-alert v-if="error" type="error" :message="$t(error)" />
    <ProductForm :loading="loading" @save="save" />
  </div>
</template>
