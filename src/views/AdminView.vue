<script setup>
import { t } from '../utils/i18n'
import { onMounted, computed } from 'vue'
import { useProductStore } from '../store/products'
import { useRequest } from '../composables/useRequest'
import { useCurrency } from '../composables/useCurrency'
import SectionHeading from '../components/SectionHeading.vue'
import RequestState from '../components/RequestState.vue'
import ProductImage from '../components/ProductImage.vue'
import { message } from 'ant-design-vue'
const store = useProductStore(),
  { loading, error, run } = useRequest(),
  del = useRequest(),
  { money } = useCurrency()
const stock = computed(() => store.items.reduce((s, p) => s + p.stock, 0))
const live = computed(() => store.items.some((p) => p.source === 'paloma'))
const load = () => run(() => store.fetch())
onMounted(load)
async function remove(id) {
  await del.run(() => store.remove(id))
  if (!del.error.value) message.success(t('Product deleted'))
}
</script>
<template>
  <div class="container section">
    <SectionHeading :title="$t('Catalog management')" :description="$t('Administrator dashboard')">
      <template #actions>
        <RouterLink v-if="!live" to="/admin/create" class="primary-link">
          {{ $t('+ Add product') }}
        </RouterLink>
        <a-button v-else :loading="loading" @click="load">{{ $t('Refresh list') }}</a-button>
      </template>
    </SectionHeading>
    <a-alert
      v-if="live"
      type="info"
      show-icon
      :message="
        $t('Products and stock come from Paloma365. Edit them there, then refresh this page.')
      "
    />
    <div class="admin-stats">
      <div class="panel">
        <span>{{ $t('Products') }}</span>
        <strong>{{ store.items.length }}</strong>
      </div>
      <div class="panel">
        <span>{{ $t('Units in stock') }}</span>
        <strong>{{ stock }}</strong>
      </div>
      <div class="panel">
        <span>{{ $t('Out of stock') }}</span>
        <strong>{{ store.items.filter((p) => !p.stock).length }}</strong>
      </div>
    </div>
    <a-alert v-if="del.error.value" type="error" :message="$t(del.error.value)" />
    <RequestState :loading="loading" :error="error" @retry="load">
      <div class="panel table-wrap">
        <table>
          <thead>
            <tr>
              <th>{{ $t('Product') }}</th>
              <th>{{ $t('Category') }}</th>
              <th>{{ $t('Price') }}</th>
              <th>{{ $t('Stock') }}</th>
              <th>{{ $t('Actions') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="p in store.items" :key="p.id">
              <td>
                <div class="table-product">
                  <ProductImage :product="p" :title="$productName(p.title)" />
                  <RouterLink :to="'/products/' + p.id">{{ $productName(p.title) }}</RouterLink>
                </div>
              </td>
              <td>{{ $t(p.category) }}</td>
              <td>{{ money(p.price) }}</td>
              <td>{{ p.stock }}</td>
              <td>
                <span v-if="p.source === 'paloma'">{{ $t('Read-only') }}</span>
                <template v-else>
                  <RouterLink :to="'/admin/' + p.id + '/edit'" class="text-link">
                    {{ $t('Edit') }}
                  </RouterLink>
                  <a-popconfirm :title="$t('Delete this product?')" @confirm="remove(p.id)">
                    <a-button danger type="link" :loading="del.loading.value">
                      {{ $t('Delete') }}
                    </a-button>
                  </a-popconfirm>
                </template>
              </td>
            </tr>
          </tbody>
        </table>
        <a-empty v-if="!store.items.length" />
      </div>
    </RequestState>
  </div>
</template>
