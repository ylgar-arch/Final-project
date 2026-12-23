import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { createApi } from '../server/api.mjs'
const { handler, db } = createApi(':memory:', { kaspiEnabled: true })
let server, base, customer, admin, order, product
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
before(async () => {
  server = createServer((req, res) => handler(req, res, () => res.end()))
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  base = 'http://127.0.0.1:' + server.address().port + '/api'
  customer = (
    await call('/login', 'POST', { email: 'customer@gramont.kz', password: 'Customer123!' })
  ).data.token
  admin = (await call('/login', 'POST', { email: 'admin@gramont.kz', password: 'Admin123!' })).data
    .token
  product = (await call('/products')).data[0]
})
after(async () => {
  await new Promise((resolve) => server.close(resolve))
  db.close()
})
test('Kaspi order is reserved but not paid; real QR links to provided merchant', async () => {
  const r = await call(
    '/orders',
    'POST',
    { phone: '8 (700) 000-00-01', items: [{ id: product.id, quantity: 1 }] },
    customer,
  )
  assert.equal(r.status, 201)
  order = r.data
  assert.equal(order.status, 'Awaiting payment')
  assert.equal((await call('/products/' + product.id)).data.stock, product.stock - 1)
  const rows = (await call('/orders', 'GET', null, customer)).data
  assert.equal(rows[0].payment_url, 'https://pay.kaspi.kz/pay/dynaje0p')
  assert.match(rows[0].payment_qr, /^data:image\/png;base64,/)
})
test('only verified exact amount can be confirmed by admin, no double confirmation', async () => {
  const path = '/orders/' + order.id + '/confirm-payment'
  assert.equal(
    (await call(path, 'POST', { amount: order.total, reference: 'DEMO-REF' }, customer)).status,
    403,
  )
  assert.equal((await call(path, 'POST', { amount: 1, reference: 'DEMO-REF' }, admin)).status, 400)
  assert.equal(
    (await call(path, 'POST', { amount: order.total, reference: 'DEMO-REF' }, admin)).data.status,
    'Paid',
  )
  assert.equal(
    (await call(path, 'POST', { amount: order.total, reference: 'DEMO-REF' }, admin)).status,
    409,
  )
})
test('cancellation releases local stock, and reference reuse is prohibited', async () => {
  const r = await call(
    '/orders',
    'POST',
    { phone: '8 (700) 000-00-01', items: [{ id: product.id, quantity: 1 }] },
    customer,
  )
  const id = r.data.id
  assert.equal(
    (
      await call(
        '/orders/' + id + '/confirm-payment',
        'POST',
        { amount: r.data.total, reference: 'DEMO-REF' },
        admin,
      )
    ).status,
    409,
  )
  assert.equal((await call('/products/' + product.id, 'DELETE', null, admin)).status, 409)
  assert.equal(
    (await call('/orders/' + id + '/cancel', 'POST', {}, admin)).data.status,
    'Cancelled',
  )
  assert.equal((await call('/products/' + product.id)).data.stock, product.stock - 1)
  assert.equal((await call('/orders/' + id + '/cancel', 'POST', {}, admin)).status, 409)
})
