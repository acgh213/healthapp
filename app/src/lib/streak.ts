import { startOfWeek, endOfWeek, isWithinInterval, parseISO } from 'date-fns'
import type { LogEntry } from '../types'

export function calculateStreak(entries: LogEntry[]): number {
  if (entries.length === 0) return 0

  const sorted = [...entries].sort((a, b) => b.completedAt - a.completedAt)
  const uniqueDates = [...new Set(sorted.map(e => e.date))]

  let streak = 0
  let current = new Date()
  current.setHours(0, 0, 0, 0)

  for (const dateStr of uniqueDates) {
    const date = parseISO(dateStr)
    date.setHours(0, 0, 0, 0)

    const diffDays = Math.round((current.getTime() - date.getTime()) / (1000 * 60 * 60 * 24))

    if (diffDays === 0 || diffDays === 1) {
      streak++
      current = date
    } else {
      break
    }
  }

  return streak
}

export function daysMovedThisWeek(entries: LogEntry[]): number {
  const now = new Date()
  const weekStart = startOfWeek(now, { weekStartsOn: 1 }) // Monday
  const weekEnd = endOfWeek(now, { weekStartsOn: 1 })

  const datesThisWeek = new Set(
    entries
      .filter(e => isWithinInterval(parseISO(e.date), { start: weekStart, end: weekEnd }))
      .map(e => e.date)
  )

  return datesThisWeek.size
}

export function totalThisMonth(entries: LogEntry[]): number {
  const now = new Date()
  const monthStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
  return entries.filter(e => e.date.startsWith(monthStr)).length
}
