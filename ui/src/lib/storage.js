const STORAGE_KEY = 'across-journal-state-v2'

export function loadState(fallback) {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return fallback
    return { ...fallback, ...JSON.parse(raw) }
  } catch {
    return fallback
  }
}

export function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}

export function entryKey(categoryId, dateKey) {
  return `${categoryId}|${dateKey}`
}
