import SunCalc from 'suncalc'

export const DEFAULT_DATE = '2026-09-15'

export const CITIES = [
  { id: 'spb', name: 'Санкт-Петербург', short: 'СПб', coords: '59.9343° с. ш., 30.3351° в. д.', lat: 59.9343, lon: 30.3351 },
  { id: 'msk', name: 'Москва', short: 'МСК', coords: '55.7558° с. ш., 37.6173° в. д.', lat: 55.7558, lon: 37.6173 },
]

const timeFormat = new Intl.DateTimeFormat('ru-RU', {
  timeZone: 'Europe/Moscow',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

const dateFormat = new Intl.DateTimeFormat('ru-RU', {
  timeZone: 'UTC',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})

export function parseDateInput(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null
  const date = new Date(`${value}T12:00:00+03:00`)
  return Number.isNaN(date.getTime()) ? null : date
}

export function formatDateLabel(value) {
  const date = new Date(`${value}T00:00:00Z`)
  if (Number.isNaN(date.getTime())) return 'дата не выбрана'
  return dateFormat.format(date).replace(/\s*г\.\s*$/, '')
}

// SunCalc может вернуть undefined или Invalid Date, если событие не наступает.
export function formatTime(date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return 'не наступает'
  return timeFormat.format(date)
}

export function minutesBetween(a, b) {
  if (!(a instanceof Date) || !(b instanceof Date)) return null
  if (Number.isNaN(a.getTime()) || Number.isNaN(b.getTime())) return null
  return Math.round((a.getTime() - b.getTime()) / 60000)
}

export function readCity(city, date) {
  const times = SunCalc.getTimes(date, city.lat, city.lon)
  const { sunset, dusk, nauticalDusk } = times
  return {
    ...city,
    sunset,
    dusk,
    nauticalDusk,
    twilightMinutes: minutesBetween(dusk, sunset),
    duskAfterSunset: Boolean(sunset && dusk && dusk > sunset),
  }
}

export function buildReport(dateInput) {
  const date = parseDateInput(dateInput)
  if (!date) return null

  const rows = CITIES.map(city => readCity(city, date))
  const [spb, msk] = rows

  return {
    date,
    rows,
    sunsetDiff: minutesBetween(spb.sunset, msk.sunset),
    duskDiff: minutesBetween(spb.dusk, msk.dusk),
    checkOk: rows.every(city => city.duskAfterSunset),
  }
}
