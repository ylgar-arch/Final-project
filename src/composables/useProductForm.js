import { reactive, computed } from 'vue'
import { t } from '../utils/i18n'
export function useProductForm(initial = {}) {
  const form = reactive({
    title: '',
    category: 'Kitchen',
    finish: '',
    description: '',
    price: 1000,
    stock: 1,
    image: 0,
    ...initial,
  })
  const rules = computed(() => ({
    title: [
      { required: true, message: t('Enter product name') },
      { max: 120, message: t('Maximum 120 characters') },
    ],
    finish: [{ required: true, message: t('Enter finish') }],
    description: [{ required: true, message: t('Enter description') }, { max: 1000 }],
    price: [{ required: true, type: 'number', min: 1 }],
    stock: [{ required: true, type: 'number', min: 0 }],
  }))
  return { form, rules }
}
