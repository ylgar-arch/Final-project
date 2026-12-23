import { dateLocale } from '../utils/i18n'
// SQLite stores CURRENT_TIMESTAMP in UTC without a zone, so mark it as UTC before showing local time.
export function useDate() {
  return {
    date: (value) =>
      new Intl.DateTimeFormat(dateLocale(), {
        dateStyle: 'medium',
        timeStyle: 'short',
        timeZone: 'Asia/Almaty',
      }).format(new Date(value.replace(' ', 'T') + 'Z')),
  }
}
