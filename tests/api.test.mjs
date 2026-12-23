import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { createApi } from '../server/api.mjs'
const { handler, db } = createApi(':memory:')
let server, base, customerToken, adminToken, productId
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
})
after(async () => {
  await new Promise((resolve) => server.close(resolve))
  db.close()
})
test('public catalog and dynamic details', async () => {
  const r = await call('/products')
  assert.equal(r.status, 200)
  assert.equal(r.data.length, 6)
  const detail = await call('/products/' + r.data[0].id)
  assert.equal(detail.status, 200)
  assert.equal((await call('/products/99999')).status, 404)
})
test('register, validate, reject duplicate and check user role', async () => {
  const bad = await call('/register', 'POST', { name: 'Test', email: 'bad', password: 'x' })
  assert.equal(bad.status, 400)
  const user = {
    name: 'Test User',
    email: 'test@example.com',
    password: 'Test12345',
    role: 'admin',
  }
  const r = await call('/register', 'POST', user)
  assert.equal(r.status, 201)
  assert.equal(r.data.user.role, 'customer')
  customerToken = r.data.token
  assert.equal((await call('/register', 'POST', user)).status, 409)
  assert.equal((await call('/me', 'GET', null, customerToken)).data.email, user.email)
})
test('admin login and rejected credentials', async () => {
  assert.equal(
    (await call('/login', 'POST', { email: 'admin@gramont.kz', password: 'wrong' })).status,
    401,
  )
  const r = await call('/login', 'POST', { email: 'admin@gramont.kz', password: 'Admin123!' })
  assert.equal(r.status, 200)
  assert.equal(r.data.user.role, 'admin')
  adminToken = r.data.token
})
const product = {
  title: 'Test product',
  description: 'Test description',
  finish: 'Chrome',
  category: 'Kitchen',
  price: 12345,
  stock: 10,
  image: 0,
}
test('API enforces auth and role', async () => {
  assert.equal((await call('/products', 'POST', product)).status, 401)
  assert.equal((await call('/products', 'POST', product, customerToken)).status, 403)
  assert.equal((await call('/orders')).status, 401)
})
test('admin CRUD and validation', async () => {
  assert.equal((await call('/products', 'POST', { ...product, stock: -1 }, adminToken)).status, 400)
  const r = await call('/products', 'POST', product, adminToken)
  assert.equal(r.status, 201)
  productId = r.data.id
  const edited = await call(
    '/products/' + productId,
    'PUT',
    { ...product, title: 'Updated product' },
    adminToken,
  )
  assert.equal(edited.status, 200)
  assert.equal(edited.data.title, 'Updated product')
  assert.equal((await call('/products/' + productId, 'DELETE', null, customerToken)).status, 403)
})
test('checkout requires valid contact phone before reserving stock', async () => {
  const items = [{ id: productId, quantity: 1 }]
  for (const phone of [undefined, '', '123', '+7 abc', '+770000000001', 7000000000]) {
    const r = await call('/orders', 'POST', { phone, items }, customerToken)
    assert.equal(r.status, 400)
    assert.equal(r.data.message, 'Enter a valid contact phone number')
  }
  assert.equal((await call('/products/' + productId)).data.stock, 10)
  assert.equal((await call('/orders', 'GET', null, customerToken)).data.length, 0)
})
test('checkout uses server price, stock, customer order history', async () => {
  const r = await call(
    '/orders',
    'POST',
    { phone: '8 (700) 000-00-01', items: [{ id: productId, quantity: 2, price: 1 }] },
    customerToken,
  )
  assert.equal(r.status, 201)
  assert.equal(r.data.total, 24690)
  assert.equal((await call('/products/' + productId)).data.stock, 8)
  assert.equal((await call('/orders', 'GET', null, customerToken)).data.length, 1)
  assert.equal(
    (
      await call(
        '/orders',
        'POST',
        { phone: '8 (700) 000-00-01', items: [{ id: productId, quantity: 99 }] },
        customerToken,
      )
    ).status,
    409,
  )
})
test('normalized contact is saved and visible only to the customer and admin', async () => {
  const customerOrders = (await call('/orders', 'GET', null, customerToken)).data
  assert.equal(customerOrders[0].contact_phone, '+77000000001')
  const adminOrders = (await call('/orders', 'GET', null, adminToken)).data
  assert.equal(adminOrders[0].contact_phone, '+77000000001')
  assert.equal(adminOrders[0].customer_name, 'Test User')
  const other = (
    await call('/login', 'POST', { email: 'customer@gramont.kz', password: 'Customer123!' })
  ).data.token
  assert.deepEqual((await call('/orders', 'GET', null, other)).data, [])
  assert.equal((await call('/orders')).status, 401)
})
test('admin deletion and order history persists', async () => {
  assert.equal((await call('/products/' + productId, 'DELETE', null, adminToken)).status, 200)
  assert.equal((await call('/products/' + productId)).status, 404)
  assert.equal(
    (await call('/orders', 'GET', null, customerToken)).data[0].items[0].title,
    'Updated product',
  )
})
test('logout invalidates session', async () => {
  assert.equal((await call('/logout', 'POST', null, customerToken)).status, 200)
  assert.equal((await call('/me', 'GET', null, customerToken)).status, 401)
})
