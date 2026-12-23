import { ref } from 'vue'
import { errorMessage } from '../actions/api'
export function useRequest() {
  const loading = ref(false),
    error = ref('')
  async function run(task) {
    loading.value = true
    error.value = ''
    try {
      return await task()
    } catch (e) {
      error.value = errorMessage(e)
      return undefined
    } finally {
      loading.value = false
    }
  }
  return { loading, error, run }
}
