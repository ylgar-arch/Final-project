import { test } from 'node:test'
import assert from 'node:assert/strict'
import { searchText, matchesSearch } from '../src/utils/catalog.js'
import { itemCount, productName, language } from '../src/utils/i18n.js'
const found = (product, query) => matchesSearch(searchText(product), query)
test('search finds a demo product in Russian, Kazakh and English', () => {
  const product = { title: 'Hygienic Shower', category: 'Bathroom', finish: 'Matte black' }
  for (const query of ['душ', 'Гигиенический', 'гигиеналық', 'shower', 'чёрный', 'черный душ', ''])
    assert.equal(found(product, query), true, query)
  assert.equal(found(product, 'трап'), false)
})
test('search finds a Paloma article typed in Latin or Cyrillic letters', () => {
  const product = { title: 'трап для душа GT001-50-CB', category: 'Drain', source: 'paloma' }
  for (const query of ['gt001', '50-cb', '50-СВ', 'трап черный', 'shower drain'])
    assert.equal(found(product, query), true, query)
  assert.equal(found(product, 'GT002'), false)
})
test('names and item counts follow the selected language', () => {
  assert.equal(itemCount(1), '1 товар')
  assert.equal(itemCount(3), '3 товара')
  assert.equal(itemCount(11), '11 товаров')
  language.value = 'en'
  assert.equal(itemCount(1), '1 item')
  assert.equal(productName('трап для душа GT001-50-CB'), 'Shower drain GT001-50-CB')
  language.value = 'ru'
})
