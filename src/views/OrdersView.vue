<script setup>
import { t } from '../utils/i18n'
import { ref, onMounted, reactive } from 'vue'
import api from '../actions/api'
import { useRequest } from '../composables/useRequest'
import { useCurrency } from '../composables/useCurrency'
import { useDate } from '../composables/useDate'
import { useAuthStore } from '../store/auth'
import SectionHeading from '../components/SectionHeading.vue'
import RequestState from '../components/RequestState.vue'
import { message } from 'ant-design-vue'
const orders = ref([]),
  auth = useAuthStore(),
  { loading, error, run } = useRequest(),
  mutation = useRequest(),
  { money } = useCurrency()
const { date } = useDate()
const forms = reactive({})
const load = () =>
  run(async () => {
    const { data } = await api.get('/orders')
    orders.value = data
    for (const o of data) if (!forms[o.id]) forms[o.id] = { reference: '', amount: null }
  })
onMounted(load)
async function confirm(o) {
  const result = await mutation.run(() =>
    api.post('/orders/' + o.id + '/confirm-payment', forms[o.id]),
  )
  if (result) {
    message.success(t('Payment confirmed manually'))
    await load()
  }
}
async function cancel(o) {
  const result = await mutation.run(() => api.post('/orders/' + o.id + '/cancel'))
  if (result) {
    message.success(t('Order cancelled; local stock released'))
    await load()
  }
}
async function fulfill(o) {
  const result = await mutation.run(() =>
    api.post('/orders/' + o.id + '/fulfill', { warehouseRecorded: true }),
  )
  if (result) {
    message.success(t('Order fulfilled'))
    await load()
  }
}
function color(status) {
  return status === 'Paid' || status === 'Placed' || status === 'Fulfilled'
    ? 'green'
    : ['Awaiting payment', 'Awaiting review'].includes(status)
      ? 'orange'
      : 'default'
}
</script>
<template>
  <div class="container section">
    <SectionHeading :title="$t(auth.isAdmin ? 'All orders' : 'My orders')" />
    <a-alert v-if="mutation.error.value" :message="$t(mutation.error.value)" type="error" />
    <RequestState :loading="loading" :error="error" @retry="load">
      <a-empty v-if="!orders.length" :description="$t('No orders yet')" />
      <div v-else class="orders">
        <article v-for="o in orders" :key="o.id" class="panel order-card">
          <div>
            <h3>{{ $t('Order #') }}{{ o.id }}</h3>
            <a-tag :color="color(o.status)">{{ $t(o.status) }}</a-tag>
          </div>
          <p class="muted">
            {{ date(o.created_at) }} ·
            {{
              o.payment_method === 'kaspi'
                ? 'Kaspi Pay'
                : $t(o.inventory_source === 'paloma' ? 'Manual order' : 'Demo order')
            }}
          </p>
          <p v-for="(item, i) in o.items" :key="i">
            {{ item.quantity }} × {{ $productName(item.title) }} —
            {{ money(item.price * item.quantity) }}
          </p>
          <strong>{{ $t('Total:') }} {{ money(o.total) }}</strong>
          <section class="order-contact">
            <h3>{{ $t('Contact details') }}</h3>
            <p v-if="auth.isAdmin && o.customer_name">
              <span>{{ $t('Customer name') }}:</span>
              <strong>{{ o.customer_name }}</strong>
            </p>
            <p>
              <span>{{ $t('Contact phone') }}:</span>
              <strong v-if="o.contact_phone">
                <a :href="'tel:' + o.contact_phone">{{ o.contact_phone }}</a>
              </strong>
              <span v-else>— {{ $t('Phone not provided') }}</span>
            </p>
            <a
              v-if="auth.isAdmin && o.contact_phone"
              :href="'https://wa.me/' + o.contact_phone.slice(1)"
              target="_blank"
              rel="noopener noreferrer"
              class="outline-link order-whatsapp"
            >
              {{ $t('Write on WhatsApp') }}
            </a>
          </section>
          <section v-if="o.payment_url" class="payment-panel">
            <h3>{{ $t('Pay with Kaspi') }}</h3>
            <img
              :src="o.payment_qr"
              width="180"
              height="180"
              alt="QR code linking to Gramont Kaspi Pay"
            />
            <p>{{ $t('Pay instruction') }}</p>
            <a :href="o.payment_url" target="_blank" rel="noopener noreferrer" class="primary-link">
              {{ $t('Open Kaspi Pay →') }}
            </a>
          </section>
          <section v-if="auth.isAdmin && o.status === 'Awaiting payment'" class="payment-panel">
            <h3>{{ $t('Manual payment verification') }}</h3>
            <p>
              {{
                $t(
                  'Check the real transaction in Kaspi Pay before confirming. Do not confirm solely based on a screenshot.',
                )
              }}
            </p>
            <a-form layout="vertical" :model="forms[o.id]" @finish="confirm(o)">
              <a-form-item
                name="reference"
                :label="$t('Verified transaction reference')"
                :rules="[{ required: true, message: $t('Enter reference') }]"
              >
                <a-input v-model:value="forms[o.id].reference" />
              </a-form-item>
              <a-form-item
                name="amount"
                :label="$t('Verified payment amount (₸)')"
                :rules="[{ required: true, type: 'number', message: $t('Enter exact amount') }]"
              >
                <a-input-number v-model:value="forms[o.id].amount" :min="1" :precision="0" />
              </a-form-item>
              <a-button type="primary" html-type="submit" :loading="mutation.loading.value">
                {{ $t('Confirm verified payment') }}
              </a-button>
            </a-form>
            <a-popconfirm
              :title="$t('Only cancel after checking that no payment was received.')"
              @confirm="cancel(o)"
            >
              <a-button danger type="link" :loading="mutation.loading.value">
                {{ $t('Cancel unpaid order') }}
              </a-button>
            </a-popconfirm>
          </section>
          <section
            v-if="
              auth.isAdmin &&
              o.inventory_source === 'paloma' &&
              ['Paid', 'Awaiting review'].includes(o.status)
            "
            class="payment-panel"
          >
            <h3>{{ $t('Warehouse fulfillment') }}</h3>
            <p>
              {{
                $t(
                  'Record the actual sale or movement in Paloma365 first. The site does not write to Paloma.',
                )
              }}
            </p>
            <a-popconfirm
              :title="$t('Have you recorded the warehouse movement in Paloma365?')"
              @confirm="fulfill(o)"
            >
              <a-button type="primary" :loading="mutation.loading.value">
                {{ $t('Mark fulfilled') }}
              </a-button>
            </a-popconfirm>
            <a-popconfirm
              v-if="o.status === 'Awaiting review'"
              :title="$t('Cancel this unfulfilled order?')"
              @confirm="cancel(o)"
            >
              <a-button danger type="link">{{ $t('Cancel order') }}</a-button>
            </a-popconfirm>
          </section>
        </article>
      </div>
    </RequestState>
  </div>
</template>
