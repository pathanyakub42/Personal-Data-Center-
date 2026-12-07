export type EntryType = 'income' | 'expense'
export type Entry = {
  id: string
  type: EntryType
  amount: number
  category: string
  party: string
  note: string
  date: string
  createdAt: string
  synced?: boolean
}
export type Tab = 'overview' | 'cashbook' | 'udhaar' | 'attendance' | 'reports'
