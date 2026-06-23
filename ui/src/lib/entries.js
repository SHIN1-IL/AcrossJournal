export function createEmptyEntry() {
  return {
    id: crypto.randomUUID(),
    title: '',
    body: '',
    timeMinutes: 0,
    number: 0,
    completed: false,
  }
}
