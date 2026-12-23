// Canonical international phone format; local Kazakhstan numbers are normalized.
export function normalizePhone(value) {
  if (typeof value !== 'string' || value.length > 40) return null
  const input = value.trim()
  if (!/^\+?[\d\s()-]+$/.test(input)) return null
  const digits = input.replace(/[^\d]/g, '')
  if (input.startsWith('+')) {
    if (digits.startsWith('7')) return /^7\d{10}$/.test(digits) ? '+' + digits : null
    return /^[1-9]\d{8,14}$/.test(digits) ? '+' + digits : null
  }
  if (/^8\d{10}$/.test(digits)) return '+7' + digits.slice(1)
  if (/^7\d{10}$/.test(digits)) return '+' + digits
  if (/^\d{10}$/.test(digits)) return '+7' + digits
  return null
}
