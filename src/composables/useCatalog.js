import { computed, ref, watch } from 'vue'
import { productCategory, productColor, searchText, matchesSearch } from '../utils/catalog'
export function useCatalog(products) {
  const search = ref(''),
    category = ref('All'),
    color = ref('All'),
    inStock = ref(false),
    sort = ref('featured'),
    page = ref(1),
    pageSize = 12
  // The searchable text is built once per product list, not on every key press.
  const indexed = computed(() =>
    products.value.map((product) => ({ product, text: searchText(product) })),
  )
  const filtered = computed(() => {
    const result = indexed.value
      .filter(
        ({ product: p, text }) =>
          (category.value === 'All' || productCategory(p) === category.value) &&
          (color.value === 'All' || productColor(p) === color.value) &&
          (!inStock.value || p.stock > 0) &&
          matchesSearch(text, search.value),
      )
      .map(({ product }) => product)
    return sort.value === 'price-low'
      ? result.sort((a, b) => (a.price ?? Infinity) - (b.price ?? Infinity))
      : sort.value === 'price-high'
        ? result.sort((a, b) => (b.price ?? -1) - (a.price ?? -1))
        : result
  })
  const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / pageSize)))
  const visible = computed(() =>
    filtered.value.slice((page.value - 1) * pageSize, page.value * pageSize),
  )
  watch([search, category, color, inStock, sort], () => (page.value = 1))
  watch(totalPages, (n) => {
    page.value = Math.min(page.value, n)
  })
  function reset() {
    search.value = ''
    category.value = 'All'
    color.value = 'All'
    inStock.value = false
  }
  return { reset, search, category, color, inStock, sort, page, totalPages, filtered, visible }
}
