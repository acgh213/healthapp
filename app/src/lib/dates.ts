import { format, parseISO } from 'date-fns'

// Use date-fns format (not toISOString) to get local-time date key
export function toDateKey(date: Date): string {
  return format(date, 'yyyy-MM-dd')
}

export function todayKey(): string {
  return toDateKey(new Date())
}

export function parseKey(key: string): Date {
  return parseISO(key)
}

export function formatDisplay(date: Date): string {
  return format(date, 'EEEE, MMMM d')
}

export function formatShort(date: Date): string {
  return format(date, 'EEE, MMM d')
}
