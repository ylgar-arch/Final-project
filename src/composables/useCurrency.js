import { t, dateLocale } from '../utils/i18n'
export function useCurrency() {
  return {
    money: (value) =>
      value == null
        ? t('Price on request')
        : new Intl.NumberFormat(dateLocale(), { maximumFractionDigits: 0 }).format(value) + ' ₸',
  }
}
