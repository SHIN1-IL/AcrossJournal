import { toDateKey } from './dateUtils'
import { entryKey } from './storage'

export function snapToQuarterHour(minutes) {
  return Math.round(Math.max(0, minutes) / 15) * 15
}

export function adjustTimeMinutes(current, deltaMinutes) {
  return Math.max(0, snapToQuarterHour((current ?? 0) + deltaMinutes))
}

export function formatDurationHMM(minutes) {
  const total = snapToQuarterHour(minutes)
  const hours = Math.floor(total / 60)
  const mins = total % 60
  return `${hours}:${String(mins).padStart(2, '0')}`
}

export function sumMonthTimeMinutesUpTo(entries, categoryId, year, month, upToDay) {
  let total = 0
  for (let day = 1; day <= upToDay; day += 1) {
    const key = entryKey(categoryId, toDateKey(new Date(year, month, day)))
    total += entries[key]?.[0]?.timeMinutes ?? 0
  }
  return total
}
