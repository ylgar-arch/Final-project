// Paloma365 is read only. The key never leaves this server.
const API = 'https://connect.paloma365.com/platform/v1'
const warehouseId = '1'
export class PalomaError extends Error {
  constructor(message) {
    super(message)
    this.status = 503
  }
}
function today() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Oral',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date())
}
function category(name) {
  const s = name.toLowerCase()
  if (/полотенцесуш/.test(s)) return 'Towel'
  if (/трап/.test(s)) return 'Drain'
  if (/картридж|сифон|креплен|аэратор|шланг|аксессуар|кран-букс|подвод/.test(s))
    return 'Accessories'
  if (/душ|лейк/.test(s)) return 'Shower'
  if (/кухн|мойк/.test(s)) return 'Kitchen'
  return 'Bathroom'
}
export function createPaloma({ key, verifiedPrices = false, fetcher = fetch, clock = today } = {}) {
  if (typeof key !== 'string' || !key.trim())
    throw new PalomaError('Paloma API key is not configured on the server.')
  async function request(path, query = {}) {
    const url = new URL(API + path)
    for (const [k, v] of Object.entries(query))
      if (v !== undefined && v !== null) url.searchParams.set(k, String(v))
    let r, data
    try {
      r = await fetcher(url, {
        headers: { Authorization: 'Bearer ' + key, Accept: 'application/json' },
        signal: AbortSignal.timeout(15000),
        redirect: 'error',
      })
      if (!r.ok) throw new Error('HTTP ' + r.status)
      data = await r.json()
    } catch {
      throw new PalomaError('Paloma365 is temporarily unavailable. Please try again.')
    }
    if (!data || data.error)
      throw new PalomaError('Paloma365 returned an error. Please check API access.')
    return data
  }
  async function collectItems() {
    const result = []
    let cursor = null
    const seen = new Set()
    for (let page = 0; page < 100; page++) {
      const data = await request('/items', { limit: 100, cursor })
      if (!Array.isArray(data.data) || !Object.hasOwn(data, 'next_cursor'))
        throw new PalomaError('Unexpected Paloma catalog format.')
      result.push(...data.data)
      cursor = data.next_cursor
      if (!cursor) return result
      if (seen.has(cursor)) break
      seen.add(cursor)
    }
    throw new PalomaError('Paloma catalog pagination could not be completed.')
  }
  async function collectStock() {
    const stock = new Map()
    let cursor = null
    const seen = new Set(),
      date = clock()
    for (let page = 0; page < 100; page++) {
      const data = await request('/reports/metrics', {
        metrics: 'stock_quantity',
        group_by: 'item,warehouse',
        warehouse_id: warehouseId,
        from: date,
        to: date,
        cursor,
      })
      if (!Array.isArray(data.sections) || !data.sections.length)
        throw new PalomaError('Unexpected Paloma stock format.')
      for (const section of data.sections) {
        if (!Array.isArray(section.rows)) throw new PalomaError('Invalid Paloma stock data.')
        for (const row of section.rows) {
          if (String(row.dims?.warehouse?.id) !== warehouseId) continue
          const id = String(row.dims?.item?.id ?? ''),
            qty = Number(row.values?.stock_quantity)
          if (!id || !Number.isFinite(qty)) throw new PalomaError('Invalid Paloma stock quantity.')
          // Same warehouse and item should occur once; do not count duplicate rows twice.
          if (stock.has(id) && stock.get(id) !== Math.max(0, Math.floor(qty)))
            throw new PalomaError('Conflicting Paloma stock rows.')
          stock.set(id, Math.max(0, Math.floor(qty)))
        }
      }
      const sectionCursors = data.sections
        .map((s) => s.next_cursor ?? s.pagination?.next_cursor)
        .filter(Boolean)
      cursor =
        data.next_cursor ??
        data.pagination?.next_cursor ??
        data.page?.next_cursor ??
        (sectionCursors.length === 1 ? sectionCursors[0] : null)
      if (!cursor) {
        if (
          data.has_more === true ||
          data.pagination?.has_more === true ||
          data.sections.some((s) => s.has_more === true) ||
          sectionCursors.length > 1
        )
          throw new PalomaError('Paloma stock pagination is incomplete.')
        return stock
      }
      if (seen.has(cursor)) break
      seen.add(cursor)
    }
    throw new PalomaError('Paloma stock pagination could not be completed.')
  }
  let cache = null,
    inflight = null
  async function fetchCatalog() {
    const [items, stock] = await Promise.all([collectItems(), collectStock()])
    const seen = new Set()
    return items
      .filter(
        (p) =>
          p &&
          !p.deleted &&
          p.in_pos_menu !== false &&
          String(p.id).match(/^\d+$/) &&
          Number.isSafeInteger(Number(p.id)) &&
          p.name &&
          !seen.has(String(p.id)) &&
          seen.add(String(p.id)),
      )
      .map((p) => {
        const supplierPrice = Number(p.price)
        const price = Math.round(supplierPrice * 500 * 1.4)
        const valid =
          verifiedPrices &&
          !p.open_price &&
          Number.isFinite(supplierPrice) &&
          supplierPrice > 0 &&
          Number.isSafeInteger(price) &&
          price > 0
        const qty = stock.get(String(p.id)) ?? 0
        return {
          id: Number(p.id),
          title: String(p.name),
          category: category(String(p.name)),
          finish: p.sku || '',
          description: p.description || '',
          price: valid ? price : null,
          stock: qty,
          image: null,
          source: 'paloma',
          orderable: valid && qty > 0,
          warehouse_id: warehouseId,
        }
      })
  }
  async function catalog({ fresh = false } = {}) {
    if (!fresh && cache && Date.now() - cache.time < 30000) return cache.data
    if (inflight) return inflight
    inflight = fetchCatalog()
      .then((data) => {
        cache = { time: Date.now(), data }
        return data
      })
      .finally(() => {
        inflight = null
      })
    return inflight
  }
  return { catalog }
}
