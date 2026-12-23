import { test } from 'node:test'
import assert from 'node:assert/strict'
import { normalizePhone } from '../shared/phone.js'
test('phone normalization supports local Kazakhstan and explicit international formats', () => {
  for (const value of ['+7 (700) 000-00-01', '8 700 000 00 01', '77000000001', '7000000001']) {
    assert.equal(normalizePhone(value), '+77000000001')
  }
  assert.equal(normalizePhone('+998 90 123 45 67'), '+998901234567')
  for (const value of [
    '',
    null,
    12345,
    '+7 700',
    '+7 (700) 000-00-001',
    'abc',
    '++77000000001',
    '+01234567890',
  ])
    assert.equal(normalizePhone(value), null)
})
