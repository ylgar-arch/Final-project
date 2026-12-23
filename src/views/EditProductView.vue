<script setup>
import { t } from '../utils/i18n'
import { ref, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useProductStore } from '../store/products'
import { useRequest } from '../composables/useRequest'
import ProductForm from '../components/ProductForm.vue'
import RequestState from '../components/RequestState.vue'
import SectionHeading from '../components/SectionHeading.vue'
import { message } from 'ant-design-vue'
const router = useRouter(),
  route = useRoute(),
  store = useProductStore(),
  product = ref(null)
const { loading, error, run } = useRequest(),
  saveRequest = useRequest()
async function load() {
  product.value = null
  const data = await run(() => store.get(route.params.id))
  if (data) product.value = data
}
watch(() => route.params.id, load, { immediate: true })
async function save(form) {
  const result = await saveRequest.run(() => store.update(route.params.id, form))
  if (result) {
    message.success(t('Product updated'))
    router.push('/admin')
  }
}
</script>
<template>
  <div class="container section">
    <SectionHeading :title="$t('Edit product')" />
    <RequestState :loading="loading" :error="error" @retry="load">
      <a-alert v-if="saveRequest.error.value" type="error" :message="$t(saveRequest.error.value)" />
      <ProductForm
        v-if="product"
        :key="product.id"
        :initial="product"
        :loading="saveRequest.loading.value"
        @save="save"
      />
    </RequestState>
  </div>
</template>
