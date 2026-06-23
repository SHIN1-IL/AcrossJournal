import { toDateKey } from './dateUtils'
import { entryKey } from './storage'

export function formatCalcNumber(value) {
  const number = Number(value) || 0
  if (Number.isInteger(number)) return String(number)
  return String(number)
}

export function adjustNumber(current, delta) {
  return Math.max(0, (Number(current) || 0) + delta)
}

export function sumMonthNumberUpTo(entries, categoryId, year, month, upToDay) {
  let total = 0
  for (let day = 1; day <= upToDay; day += 1) {
    const key = entryKey(categoryId, toDateKey(new Date(year, month, day)))
    total += Number(entries[key]?.[0]?.number) || 0
  }
  return total
}
