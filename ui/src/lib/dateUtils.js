export function toDateKey(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function parseDateKey(dateKey) {
  const [year, month, day] = dateKey.split('-').map(Number)
  return new Date(year, month - 1, day)
}

export function formatYearMonth(year, month, locale) {
  return new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: 'long',
  }).format(new Date(year, month, 1))
}

export function formatSelectedDay(dateKey, locale) {
  return new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long',
  }).format(parseDateKey(dateKey))
}

export function getWeekdayLabels(locale) {
  const sunday = new Date(2026, 10, 1)
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(sunday)
    date.setDate(sunday.getDate() + index)
    return new Intl.DateTimeFormat(locale, { weekday: 'long' }).format(date)
  })
}

export function buildCalendarCells(year, month) {
  const firstDay = new Date(year, month, 1)
  const startOffset = firstDay.getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const cells = []

  for (let i = 0; i < 35; i += 1) {
    const dayNumber = i - startOffset + 1
    if (dayNumber < 1 || dayNumber > daysInMonth) {
      cells.push(null)
    } else {
      cells.push(new Date(year, month, dayNumber))
    }
  }

  return cells
}

export function isWeekend(date) {
  const day = date.getDay()
  return day === 0 || day === 6
}

export function shiftMonth(year, month, delta) {
  const next = new Date(year, month + delta, 1)
  return { year: next.getFullYear(), month: next.getMonth() }
}

export function getNextMonthLabel(year, month, locale) {
  const next = new Date(year, month + 1, 1)
  return new Intl.DateTimeFormat(locale, { month: 'long' }).format(next)
}
