import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createPaloma } from '../server/paloma.mjs'
import { createApi } from '../server/api.mjs'
import { createServer } from 'node:http'
const products = [
  {
    id: '924',
    name: 'трап для душа GT001-50-RS',
    price: '20.00',
    currency: 'KZT',
    deleted: false,
    in_pos_menu: true,
  },
  {
    id: '925',
    name: 'трап для душа GT001-60-RS',
    price: '22.00',
    currency: 'KZT',
    deleted: false,
    in_pos_menu: true,
  },
  {
    id: '927',
    name: 'трап для душа GT001-50-CB',
    price: '21.00',
    currency: 'KZT',
    deleted: false,
    in_pos_menu: true,
  },
]
const row = (id, warehouse, qty) => ({
  dims: { item: { id: String(id) }, warehouse: { id: String(warehouse) } },
  values: { stock_quantity: String(qty) },
})
function fakeFetch(calls, stock = 3) {
  return async (url, options) => {
    assert.equal(url.origin, 'https://connect.paloma365.com')
    assert.equal(options.headers.Authorization, 'Bearer test-read-key')
    calls.push(url.href)
    const cursor = url.searchParams.get('cursor')
    if (url.pathname.endsWith('/items'))
      return Response.json(
        cursor
          ? { data: products.slice(1), next_cursor: null }
          : { data: products.slice(0, 1), next_cursor: 'catalog-page-2' },
      )
    assert.equal(url.searchParams.get('warehouse_id'), '1')
    assert.equal(url.searchParams.get('metrics'), 'stock_quantity')
    return Response.json(
      cursor
        ? {
            sections: [{ rows: [row(925, 1, 0), row(927, 2, 100)], has_more: false }],
            next_cursor: null,
          }
        : {
            sections: [{ rows: [row(924, 1, stock), row(924, 2, 999)], has_more: true }],
            next_cursor: 'stock-page-2',
          },
    )
  }
}
test('Paloma maps all pages by item ID, filters warehouse, converts price using 700 multiplier', async () => {
  const calls = []
  const a = createPaloma({
    key: 'test-read-key',
    verifiedPrices: true,
    fetcher: fakeFetch(calls),
    clock: () => '2026-12-24',
  })
  const data = await a.catalog()
  assert.equal(calls.length, 4)
  assert.deepEqual(
    data.map((p) => [p.id, p.stock, p.price]),
    [
      [924, 3, 14000],
      [925, 0, 15400],
      [927, 0, 14700],
    ],
  )
  assert.equal(data[0].orderable, true)
  assert.equal(data[2].orderable, false)
  await a.catalog()
  assert.equal(calls.length, 4)
  await a.catalog({ fresh: true })
  assert.equal(calls.length, 8)
})
test('Paloma refuses missing key, broken API, incomplete pagination and hides unverified prices', async () => {
  assert.throws(() => createPaloma({ key: '' }))
  const a = createPaloma({ key: 'test-read-key', fetcher: fakeFetch([]) })
  assert.equal((await a.catalog())[0].price, null)
  const broken = createPaloma({
    key: 'test-read-key',
    fetcher: async () => new Response('', { status: 503 }),
  })
  await assert.rejects(broken.catalog(), { status: 503 })
  const incomplete = createPaloma({
    key: 'test-read-key',
    fetcher: async (url) =>
      Response.json(
        url.pathname.endsWith('/items')
          ? { data: products, next_cursor: null }
          : { sections: [{ rows: [], has_more: true }] },
      ),
  })
  await assert.rejects(incomplete.catalog(), { status: 503 })
})
test('live API checks latest stock, reserves locally, rejects overselling and allows admin cancellation', async () => {
  let qty = 3,
    calls = 0,
    failRead = false
  const adapter = {
    async catalog({ fresh } = {}) {
      if (fresh) calls++
      if (failRead) throw Object.assign(new Error('unavailable'), { status: 503 })
      return [
        {
          id: 924,
          title: 'Real drain',
          price: 14000,
          stock: qty,
          source: 'paloma',
          orderable: true,
        },
      ]
    },
  }
  const { handler, db } = createApi(':memory:', {
    palomaEnabled: true,
    palomaCheckout: true,
    palomaPricesVerified: true,
    palomaAdapter: adapter,
  })
  const server = createServer((req, res) => handler(req, res, () => res.end()))
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  const base = 'http://127.0.0.1:' + server.address().port + '/api'
  async function call(path, method = 'GET', data, token) {
    const r = await fetch(base + path, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: 'Bearer ' + token } : {}),
      },
      ...(data ? { body: JSON.stringify(data) } : {}),
    })
    return { status: r.status, data: await r.json() }
  }
  try {
    const customer = (
      await call('/login', 'POST', { email: 'customer@gramont.kz', password: 'Customer123!' })
    ).data.token
    const admin = (
      await call('/login', 'POST', { email: 'admin@gramont.kz', password: 'Admin123!' })
    ).data.token
    const buy = (quantity, source = 'paloma') =>
      call(
        '/orders',
        'POST',
        { phone: '8 (700) 000-00-01', items: [{ id: 924, quantity, source }] },
        customer,
      )
    assert.equal((await call('/products')).data[0].stock, 3)
    assert.equal((await buy(1, 'local')).status, 409)
    const r = await buy(2)
    assert.equal(r.status, 201)
    assert.equal(r.data.total, 28000)
    assert.equal(r.data.status, 'Awaiting review')
    assert.equal((await call('/orders', 'GET', null, admin)).data[0].contact_phone, '+77000000001')
    assert.equal((await call('/products')).data[0].stock, 1)
    assert.equal((await buy(2)).status, 409)
    qty = 1
    assert.equal((await buy(1)).status, 409)
    failRead = true
    assert.equal((await buy(1)).status, 503)
    failRead = false
    assert.equal((await call('/orders/' + r.data.id + '/cancel', 'POST', {}, customer)).status, 403)
    assert.equal(
      (await call('/orders/' + r.data.id + '/cancel', 'POST', {}, admin)).data.status,
      'Cancelled',
    )
    assert.equal((await call('/products')).data[0].stock, 1)
    const r2 = await buy(1)
    assert.equal(r2.status, 201)
    assert.equal((await call('/orders/' + r2.data.id + '/fulfill', 'POST', {}, admin)).status, 400)
    qty = 0
    assert.equal(
      (await call('/orders/' + r2.data.id + '/fulfill', 'POST', { warehouseRecorded: true }, admin))
        .data.status,
      'Fulfilled',
    )
    assert.equal((await call('/products')).data[0].stock, 0)
    assert.ok(calls >= 4)
    assert.equal((await call('/products/924', 'DELETE', null, admin)).status, 403)
  } finally {
    await new Promise((resolve) => server.close(resolve))
    db.close()
  }
})
