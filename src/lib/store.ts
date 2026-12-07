import type { Entry } from '../types'

const KEY = 'pkb_entries_v1'

export function loadEntries(): Entry[] {
  try { return JSON.parse(localStorage.getItem(KEY) || '[]') as Entry[] }
  catch { return [] }
}
export function saveEntries(entries: Entry[]) {
  localStorage.setItem(KEY, JSON.stringify(entries))
}
export function addEntry(entry: Entry) {
  const next = [entry, ...loadEntries()]
  saveEntries(next)
  return next
}
