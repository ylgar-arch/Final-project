import { test } from 'node:test'
import assert from 'node:assert/strict'
import { productColor, productCategory, photoFor } from '../src/utils/catalog.js'
test('article suffix colors, bare article and Cyrillic equivalents', () => {
  for (const [title, color] of [
    ['2054', 'chrome'],
    ['2054-C', 'chrome'],
    ['2054-с', 'chrome'],
    ['2054-CB', 'black'],
    ['2054-СВ', 'black'],
    ['GT001-50-RS', 'satin'],
    ['2054-CN', 'graphite'],
    ['2054-LG', 'gold'],
    ['2054-CW', 'white'],
    ['смеситель 2054-CB 50 см', 'black'],
  ])
    assert.equal(productColor({ title }), color, title)
  assert.equal(productColor({ title: 'Шланг без артикула' }), null)
})
test('category-specific images and separate drain and towel filters', () => {
  assert.equal(productCategory({ title: 'трап GT001', category: 'Accessories' }), 'Drain')
  assert.equal(
    productCategory({ title: 'полотенцесушитель 120 см', category: 'Accessories' }),
    'Towel',
  )
  assert.equal(
    photoFor({ title: 'трап GT001', source: 'paloma', category: 'Drain' }),
    '/images/brand/drain.jpg',
  )
  assert.equal(photoFor({ title: 'картридж', source: 'paloma', category: 'Accessories' }), null)
})
