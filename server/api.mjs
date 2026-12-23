import { DatabaseSync } from 'node:sqlite'
import { randomBytes, scryptSync, timingSafeEqual, createHash } from 'node:crypto'
import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import QRCode from 'qrcode'
import { createPaloma, PalomaError } from './paloma.mjs'
import { normalizePhone } from '../shared/phone.js'

const hashToken = (token) => createHash('sha256').update(token).digest('hex')
function passwordHash(password) {
  const salt = randomBytes(16).toString('hex')
  return salt + ':' + scryptSync(password, salt, 64).toString('hex')
}
function verify(password, stored) {
  const [salt, hash] = stored.split(':')
  return timingSafeEqual(Buffer.from(hash, 'hex'), scryptSync(password, salt, 64))
}
const seed = [
  [
    'Kitchen Mixer',
    'Kitchen',
    'Matte black',
    'Brass body with a smooth swivel spout. Designed for everyday kitchen use.',
    11900,
    24,
    0,
  ],
  [
    'Basin Mixer',
    'Bathroom',
    'Brushed gold',
    'A compact single-lever mixer with an elegant brushed finish.',
    7900,
    30,
    1,
  ],
  [
    'Rain Shower 3-in-1',
    'Shower',
    'Chrome',
    'Overhead rain shower, handheld shower and mixer in one set.',
    21900,
    12,
    2,
  ],
  [
    'Linear Shower Drain 50 cm',
    'Accessories',
    'Stainless steel',
    'Low-profile linear drain with removable grate for easy cleaning.',
    5990,
    18,
    3,
  ],
  [
    'Hygienic Shower',
    'Bathroom',
    'Matte black',
    'Handheld hygienic shower with flexible hose and holder.',
    6900,
    20,
    4,
  ],
  [
    'Towel Warmer 120 cm',
    'Accessories',
    'Satin silver',
    'Modern ladder-style towel warmer for an organized bathroom.',
    29900,
    7,
    5,
  ],
]
class HttpError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}
const fail = (status, msg) => {
  throw new HttpError(status, msg)
}
async function body(req) {
  let raw = ''
  for await (const chunk of req) {
    raw += chunk
    if (raw.length > 100000) fail(413, 'Request too large')
  }
  try {
    return JSON.parse(raw || '{}')
  } catch {
    fail(400, 'Invalid JSON')
  }
}
const clean = (value) => (typeof value === 'string' ? value.trim() : '')
const userDto = ({ id, name, email, role }) => ({ id, name, email, role })
export function createApi(filename = process.env.GRAMONT_DB || 'data/gramont.sqlite', config = {}) {
  const kaspiLink = 'https://pay.kaspi.kz/pay/dynaje0p'
  const palomaEnabled = config.palomaEnabled === true
  const paloma = palomaEnabled
    ? config.palomaAdapter ||
      createPaloma({ key: config.palomaKey, verifiedPrices: config.palomaPricesVerified })
    : null
  // Never permit payment against an unverified external warehouse.
  const palomaCheckout =
    palomaEnabled && config.palomaCheckout === true && config.palomaPricesVerified === true
  const kaspiEnabled = (!palomaEnabled || palomaCheckout) && config.kaspiEnabled === true
  const kaspiQr = kaspiEnabled ? QRCode.toDataURL(kaspiLink, { width: 220, margin: 2 }) : null
  if (filename !== ':memory:') mkdirSync(dirname(filename), { recursive: true })
  const db = new DatabaseSync(filename)
  db.exec(`PRAGMA foreign_keys=ON;
 CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY,name TEXT NOT NULL,email TEXT UNIQUE NOT NULL,password TEXT NOT NULL,role TEXT NOT NULL CHECK(role IN ('admin','customer')));
 CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS products(id INTEGER PRIMARY KEY AUTOINCREMENT,title TEXT NOT NULL,category TEXT NOT NULL,finish TEXT NOT NULL,description TEXT NOT NULL,price INTEGER NOT NULL CHECK(price>0),stock INTEGER NOT NULL CHECK(stock>=0),image INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS orders(id INTEGER PRIMARY KEY AUTOINCREMENT,user_id INTEGER NOT NULL REFERENCES users(id),total INTEGER NOT NULL,status TEXT NOT NULL DEFAULT 'Placed',created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
 CREATE TABLE IF NOT EXISTS order_items(id INTEGER PRIMARY KEY,order_id INTEGER NOT NULL REFERENCES orders(id),title TEXT NOT NULL,price INTEGER NOT NULL,quantity INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS metadata(key TEXT PRIMARY KEY);`)
  const columns = (table) =>
    db
      .prepare('PRAGMA table_info(' + table + ')')
      .all()
      .map((c) => c.name)
  if (!columns('order_items').includes('product_id'))
    db.exec('ALTER TABLE order_items ADD COLUMN product_id INTEGER')
  if (!columns('orders').includes('inventory_source'))
    db.exec("ALTER TABLE orders ADD COLUMN inventory_source TEXT NOT NULL DEFAULT 'local'")
  if (!columns('orders').includes('payment_reference'))
    db.exec('ALTER TABLE orders ADD COLUMN payment_reference TEXT')
  if (!columns('orders').includes('contact_phone'))
    db.exec('ALTER TABLE orders ADD COLUMN contact_phone TEXT')
  if (!columns('orders').includes('payment_method'))
    db.exec("ALTER TABLE orders ADD COLUMN payment_method TEXT NOT NULL DEFAULT 'demo'")
  db.exec(
    'CREATE UNIQUE INDEX IF NOT EXISTS payment_reference_unique ON orders(payment_reference) WHERE payment_reference IS NOT NULL',
  )
  if (!db.prepare('SELECT 1 FROM metadata WHERE key=?').get('seeded')) {
    db.exec('BEGIN')
    try {
      const add = db.prepare(
        'INSERT INTO products(title,category,finish,description,price,stock,image) VALUES(?,?,?,?,?,?,?)',
      )
      seed.forEach((p) => add.run(...p))
      const addUser = db.prepare('INSERT INTO users(name,email,password,role) VALUES(?,?,?,?)')
      addUser.run(
        'Gramont Admin',
        'admin@gramont.kz',
        passwordHash(process.env.GRAMONT_ADMIN_PASSWORD || 'Admin123!'),
        'admin',
      )
      addUser.run('Demo Customer', 'customer@gramont.kz', passwordHash('Customer123!'), 'customer')
      db.prepare('INSERT INTO metadata VALUES(?)').run('seeded')
      db.exec('COMMIT')
    } catch (e) {
      db.exec('ROLLBACK')
      throw e
    }
  }
  const reserved = (id) =>
    Number(
      db
        .prepare(
          "SELECT COALESCE(SUM(i.quantity),0) n FROM order_items i JOIN orders o ON o.id=i.order_id WHERE o.inventory_source='paloma' AND o.status IN ('Awaiting review','Awaiting payment','Paid') AND i.product_id=?",
        )
        .get(id).n,
    )
  const liveCatalog = async (fresh = false) =>
    (await paloma.catalog({ fresh })).map((p) => {
      const stock = Math.max(0, p.stock - reserved(p.id))
      return { ...p, stock, orderable: palomaCheckout && p.orderable && stock > 0 }
    })
  const getProduct = (id) => db.prepare('SELECT * FROM products WHERE id=?').get(id)
  const auth = (req) => {
    const token = req.headers.authorization?.match(/^Bearer (.+)$/)?.[1]
    if (!token) fail(401, 'Please sign in')
    const user = db
      .prepare(
        'SELECT u.* FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token=? AND s.expires>?',
      )
      .get(hashToken(token), Date.now())
    if (!user) fail(401, 'Session expired. Please sign in again.')
    return user
  }
  const admin = (req) => {
    const u = auth(req)
    if (u.role !== 'admin') fail(403, 'Administrator access required')
    return u
  }
  function session(user) {
    const token = randomBytes(32).toString('hex')
    db.prepare('INSERT INTO sessions VALUES(?,?,?)').run(
      hashToken(token),
      user.id,
      Date.now() + 7 * 86400000,
    )
    return { token, user: userDto(user) }
  }
  const productFields = (p) => {
    const values = [
      clean(p.title),
      clean(p.category),
      clean(p.finish),
      clean(p.description),
      Number(p.price),
      Number(p.stock),
      Number(p.image),
    ]
    if (values.slice(0, 4).some((v) => !v) || values[0].length > 120 || values[3].length > 1000)
      fail(400, 'Please complete product fields')
    if (!['Kitchen', 'Bathroom', 'Shower', 'Accessories', 'Towel', 'Drain'].includes(values[1]))
      fail(400, 'Invalid category')
    if (
      !Number.isSafeInteger(values[4]) ||
      values[4] <= 0 ||
      values[4] > 100000000 ||
      !Number.isSafeInteger(values[5]) ||
      values[5] < 0 ||
      values[5] > 100000 ||
      !Number.isInteger(values[6]) ||
      values[6] < 0 ||
      values[6] > 5
    )
      fail(400, 'Invalid price, stock or photo')
    return values
  }
  async function handler(req, res, next) {
    const url = new URL(req.url, 'http://localhost'),
      path = url.pathname,
      method = req.method
    if (!path.startsWith('/api/')) return next()
    res.setHeader('Content-Type', 'application/json; charset=utf-8')
    res.setHeader('Cache-Control', 'no-store')
    const send = (status, data) => {
      res.statusCode = status
      res.end(JSON.stringify(data))
    }
    try {
      if (path === '/api/checkout/config' && method === 'GET')
        return send(200, {
          kaspiEnabled,
          inventorySource: palomaEnabled ? 'paloma' : 'local',
          checkoutEnabled: !palomaEnabled || palomaCheckout,
        })
      if (path === '/api/register' && method === 'POST') {
        const p = await body(req),
          name = clean(p.name),
          email = clean(p.email).toLowerCase(),
          password = typeof p.password === 'string' ? p.password : ''
        if (
          !name ||
          name.length > 100 ||
          !/^\S+@\S+\.\S+$/.test(email) ||
          password.length < 8 ||
          password.length > 128
        )
          fail(400, 'Provide name, valid email and password (8–128 characters)')
        if (db.prepare('SELECT id FROM users WHERE email=?').get(email))
          fail(409, 'Email already registered')
        const id = db
          .prepare('INSERT INTO users(name,email,password,role) VALUES(?,?,?,?)')
          .run(name, email, passwordHash(password), 'customer').lastInsertRowid
        return send(201, session(db.prepare('SELECT * FROM users WHERE id=?').get(id)))
      }
      if (path === '/api/login' && method === 'POST') {
        const p = await body(req),
          u = db.prepare('SELECT * FROM users WHERE email=?').get(clean(p.email).toLowerCase())
        if (
          !u ||
          typeof p.password !== 'string' ||
          p.password.length > 128 ||
          !verify(p.password, u.password)
        )
          fail(401, 'Incorrect email or password')
        return send(200, session(u))
      }
      if (path === '/api/me' && method === 'GET') return send(200, userDto(auth(req)))
      if (path === '/api/logout' && method === 'POST') {
        auth(req)
        db.prepare('DELETE FROM sessions WHERE token=?').run(
          hashToken(req.headers.authorization.slice(7)),
        )
        return send(200, { ok: true })
      }
      if (path === '/api/products' && method === 'GET' && palomaEnabled)
        return send(200, await liveCatalog())
      if (path === '/api/products' && method === 'GET')
        return send(200, db.prepare('SELECT * FROM products ORDER BY id DESC').all())
      if (path === '/api/products' && method === 'POST') {
        admin(req)
        if (palomaEnabled) fail(403, 'Paloma catalog is read-only; edit products in Paloma365.')
        const fields = productFields(await body(req))
        const id = db
          .prepare(
            'INSERT INTO products(title,category,finish,description,price,stock,image) VALUES(?,?,?,?,?,?,?)',
          )
          .run(...fields).lastInsertRowid
        return send(201, getProduct(id))
      }
      const match = path.match(/^\/api\/products\/(\d+)$/)
      if (match) {
        const id = Number(match[1])
        if (palomaEnabled) {
          if (method !== 'GET') {
            admin(req)
            fail(403, 'Paloma catalog is read-only.')
          }
          const p = (await liveCatalog()).find((p) => p.id === id)
          if (!p) fail(404, 'Product not found')
          return send(200, p)
        }
        const p = getProduct(id)
        if (!p) fail(404, 'Product not found')
        if (method === 'GET') return send(200, p)
        if (method === 'PUT') {
          admin(req)
          db.prepare(
            'UPDATE products SET title=?,category=?,finish=?,description=?,price=?,stock=?,image=? WHERE id=?',
          ).run(...productFields(await body(req)), id)
          return send(200, getProduct(id))
        }
        if (method === 'DELETE') {
          admin(req)
          if (
            db
              .prepare(
                "SELECT 1 FROM order_items i JOIN orders o ON o.id=i.order_id WHERE i.product_id=? AND o.status='Awaiting payment'",
              )
              .get(id)
          )
            fail(409, 'Product reserved by an unpaid order')
          db.prepare('DELETE FROM products WHERE id=?').run(id)
          return send(200, { ok: true })
        }
      }
      if (path === '/api/orders' && method === 'GET') {
        const u = auth(req)
        const rows =
          u.role === 'admin'
            ? db
                .prepare(
                  'SELECT o.*, u.name AS customer_name FROM orders o JOIN users u ON o.user_id=u.id ORDER BY o.id DESC',
                )
                .all()
            : db.prepare('SELECT * FROM orders WHERE user_id=? ORDER BY id DESC').all(u.id)
        return send(
          200,
          await Promise.all(
            rows.map(async (o) => ({
              ...o,
              items: db
                .prepare('SELECT title,price,quantity FROM order_items WHERE order_id=?')
                .all(o.id),
              ...(kaspiEnabled &&
              o.payment_method === 'kaspi' &&
              o.status === 'Awaiting payment' &&
              u.role === 'customer'
                ? { payment_url: kaspiLink, payment_qr: await kaspiQr }
                : {}),
            })),
          ),
        )
      }
      if (path === '/api/orders' && method === 'POST') {
        const u = auth(req)
        if (u.role !== 'customer') fail(403, 'Use a customer account to order')
        if (palomaEnabled && !palomaCheckout)
          fail(
            409,
            'Live catalog checkout is disabled. Verify retail prices and enable checkout first.',
          )
        const p = await body(req)
        const contactPhone = normalizePhone(p?.phone)
        if (!contactPhone) fail(400, 'Enter a valid contact phone number')
        const paymentMethod = kaspiEnabled ? 'kaspi' : 'demo'
        if (!Array.isArray(p.items) || !p.items.length || p.items.length > 100)
          fail(400, 'Cart is empty or too large')
        const quantities = new Map()
        for (const i of p.items) {
          if ((palomaEnabled && i.source !== 'paloma') || (!palomaEnabled && i.source === 'paloma'))
            fail(
              409,
              'Cart belongs to a different inventory mode. Clear it and add products again.',
            )
          if (
            !Number.isSafeInteger(i.id) ||
            !Number.isSafeInteger(i.quantity) ||
            i.quantity <= 0 ||
            i.quantity > 100
          )
            fail(400, 'Invalid quantity')
          quantities.set(i.id, (quantities.get(i.id) || 0) + i.quantity)
        }
        // Read external stock immediately before checkout; the local transaction also checks outstanding reservations.
        const live = palomaEnabled ? await paloma.catalog({ fresh: true }) : null
        db.exec('BEGIN IMMEDIATE')
        try {
          const items = [...quantities].map(([id, quantity]) => {
            const product = palomaEnabled ? live.find((p) => p.id === id) : getProduct(id)
            if (
              !product ||
              (palomaEnabled && (!product.orderable || product.price === null)) ||
              product.stock - (palomaEnabled ? reserved(id) : 0) < quantity
            )
              fail(409, 'Not enough stock. Update your cart.')
            return { ...product, quantity }
          })
          const total = items.reduce((s, p) => s + p.price * p.quantity, 0)
          const status = kaspiEnabled
            ? 'Awaiting payment'
            : palomaEnabled
              ? 'Awaiting review'
              : 'Placed'
          const id = db
            .prepare(
              'INSERT INTO orders(user_id,total,status,payment_method,inventory_source,contact_phone) VALUES(?,?,?,?,?,?)',
            )
            .run(
              u.id,
              total,
              status,
              paymentMethod,
              palomaEnabled ? 'paloma' : 'local',
              contactPhone,
            ).lastInsertRowid
          for (const i of items) {
            db.prepare(
              'INSERT INTO order_items(order_id,title,price,quantity,product_id) VALUES(?,?,?,?,?)',
            ).run(id, i.title, i.price, i.quantity, i.id)
            if (!palomaEnabled)
              db.prepare('UPDATE products SET stock=stock-? WHERE id=?').run(i.quantity, i.id)
          }
          db.exec('COMMIT')
          return send(201, { id: Number(id), total, status, payment_method: paymentMethod })
        } catch (e) {
          db.exec('ROLLBACK')
          throw e
        }
      }
      const orderAction = path.match(/^\/api\/orders\/(\d+)\/(confirm-payment|cancel|fulfill)$/)
      if (orderAction && method === 'POST') {
        admin(req)
        const id = Number(orderAction[1]),
          order = db.prepare('SELECT * FROM orders WHERE id=?').get(id)
        if (!order) fail(404, 'Order not found')
        if (orderAction[2] === 'fulfill') {
          if (
            order.inventory_source !== 'paloma' ||
            !['Paid', 'Awaiting review'].includes(order.status)
          )
            fail(409, 'Order is not ready for fulfillment')
          const p = await body(req)
          if (p.warehouseRecorded !== true)
            fail(400, 'Confirm warehouse movement was recorded in Paloma365 manually.')
          const updated = db
            .prepare(
              "UPDATE orders SET status='Fulfilled' WHERE id=? AND status IN ('Paid','Awaiting review')",
            )
            .run(id)
          if (!updated.changes) fail(409, 'Order status changed')
          return send(200, { id, status: 'Fulfilled' })
        }
        if (
          order.status !== 'Awaiting payment' &&
          !(orderAction[2] === 'cancel' && order.status === 'Awaiting review')
        )
          fail(409, 'Order is not awaiting payment or review')
        if (orderAction[2] === 'confirm-payment') {
          if (order.payment_method !== 'kaspi') fail(409, 'Order is not a Kaspi payment')
          const p = await body(req),
            reference = clean(p.reference)
          if (
            !reference ||
            reference.length > 150 ||
            !Number.isSafeInteger(p.amount) ||
            p.amount !== order.total
          )
            fail(400, 'Enter the verified payment reference and exact order amount')
          if (db.prepare('SELECT id FROM orders WHERE payment_reference=?').get(reference))
            fail(409, 'Payment reference already used')
          const updated = db
            .prepare(
              "UPDATE orders SET status='Paid',payment_reference=? WHERE id=? AND status='Awaiting payment'",
            )
            .run(reference, id)
          if (!updated.changes) fail(409, 'Order status changed; refresh before confirming')
          return send(200, { id, status: 'Paid' })
        }
        db.exec('BEGIN IMMEDIATE')
        try {
          const items = db
            .prepare('SELECT product_id,quantity FROM order_items WHERE order_id=?')
            .all(id)
          if (order.inventory_source === 'local')
            for (const i of items)
              db.prepare('UPDATE products SET stock=stock+? WHERE id=?').run(
                i.quantity,
                i.product_id,
              )
          db.prepare("UPDATE orders SET status='Cancelled' WHERE id=?").run(id)
          db.exec('COMMIT')
          return send(200, { id, status: 'Cancelled' })
        } catch (e) {
          db.exec('ROLLBACK')
          throw e
        }
      }
      fail(404, 'Endpoint not found')
    } catch (e) {
      if (!(e instanceof HttpError) && !(e instanceof PalomaError)) console.error(e)
      send(e.status || 500, { message: e.status ? e.message : 'Server error' })
    }
  }
  return { handler, db }
}
