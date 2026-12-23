import { productNames, translations } from './i18n.js'
export const categories = ['All', 'Kitchen', 'Bathroom', 'Shower', 'Towel', 'Drain', 'Accessories']
export const colors = [
  { key: 'chrome', swatch: '#cdd2d5' },
  { key: 'black', swatch: '#202126' },
  { key: 'satin', swatch: '#b3b6b5' },
  { key: 'graphite', swatch: '#5e6269' },
  { key: 'gold', swatch: '#c7a162' },
  { key: 'white', swatch: '#ffffff' },
]
const suffix = { C: 'chrome', CB: 'black', RS: 'satin', CN: 'graphite', LG: 'gold', CW: 'white' }
const normalize = (s) =>
  String(s || '')
    .toUpperCase()
    .replace(
      /[СВНКМОРТХАЕ]/g,
      (c) =>
        ({
          С: 'C',
          В: 'B',
          Н: 'H',
          К: 'K',
          М: 'M',
          О: 'O',
          Р: 'P',
          Т: 'T',
          Х: 'X',
          А: 'A',
          Е: 'E',
        })[c],
    )
    .replace(/[–—]/g, '-')
export function productColor(p) {
  const finish = String(p.finish || '').toLowerCase()
  if (/chrome|хром/.test(finish)) return 'chrome'
  if (/black|черн|чёрн/.test(finish)) return 'black'
  if (/satin|сатин/.test(finish)) return 'satin'
  if (/graphite|графит/.test(finish)) return 'graphite'
  if (/gold|золот/.test(finish)) return 'gold'
  if (/white|бел/.test(finish)) return 'white'
  const tokens = [p.sku, p.finish, p.title].flatMap(
    (s) => normalize(s).match(/[A-Z0-9]+(?:-[A-Z0-9]+)*/g) || [],
  )
  for (const token of tokens) {
    if (!/\d/.test(token)) continue
    const code = token.match(/(?:-)?(CB|RS|CN|LG|CW|C)$/)?.[1]
    if (code && suffix[code]) return suffix[code]
  }
  for (const token of tokens) if (/^[A-Z]*\d{3,}(?:-\d+)*$/.test(token)) return 'chrome'
  return null
}
export function productCategory(p) {
  const title = String(p.title || '').toLowerCase()
  if (/полотенцесуш|towel warmer|сүлгі/.test(title)) return 'Towel'
  if (/трап|linear drain|shower drain/.test(title)) return 'Drain'
  return p.category
}
const base = '/images/brand/'
export const categoryPhotos = {
  Kitchen: 'kitchen-1.jpg',
  Bathroom: 'bathroom.jpg',
  Shower: 'shower.jpg',
  Towel: 'towel-crop.jpg',
  Drain: 'drain.jpg',
  Accessories: 'drain.jpg',
}
export function photoFor(p) {
  const cat = productCategory(p)
  if (p.source !== 'paloma' && Number.isInteger(p.image)) {
    const names = [
      'kitchen-1.jpg',
      'bathroom.jpg',
      'shower.jpg',
      'drain.jpg',
      'shower.jpg',
      'towel-crop.jpg',
    ]
    return names[p.image] ? base + names[p.image] : null
  }
  if (p.source === 'paloma' && cat === 'Accessories') return null
  return categoryPhotos[cat] ? base + categoryPhotos[cat] : null
}
export const kitchenGallery = [
  'kitchen-1.jpg',
  'kitchen-2.jpg',
  'kitchen-3.jpg',
  'kitchen-4.jpg',
  'kitchen-5.jpg',
].map((s) => base + s)

export const finishClass = (key) => 'finish-' + key
// "СВ" typed in Cyrillic must find the Latin article "CB", so both sides get the same spelling.
const lookalikes = {
  с: 'c',
  в: 'b',
  н: 'h',
  к: 'k',
  м: 'm',
  о: 'o',
  р: 'p',
  т: 't',
  х: 'x',
  а: 'a',
  е: 'e',
  ё: 'e',
}
const searchable = (value) =>
  String(value || '')
    .toLowerCase()
    .replace(/[свнкмортхаеё]/g, (c) => lookalikes[c])
export function searchText(product) {
  const color = productColor(product)
  return searchable(
    [
      ...productNames(product.title),
      product.finish,
      product.description,
      product.sku,
      ...translations(productCategory(product)),
      ...(color ? translations(color) : []),
    ].join(' '),
  )
}
export function matchesSearch(text, query) {
  return searchable(query)
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => text.includes(word))
}
