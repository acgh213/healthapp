import { endOfWeek, isWithinInterval, parseISO, startOfWeek } from 'date-fns'
import type { LogEntry, XPEvent } from '../types'

function uniqueSortedDateKeys(dateKeys: string[]): string[] {
  return [...new Set(dateKeys)].sort((a, b) => (a < b ? 1 : -1))
}

export function calculateDateStreak(dateKeys: string[], now = new Date()): number {
  if (dateKeys.length === 0) return 0

  const uniqueDates = uniqueSortedDateKeys(dateKeys)
  const today = new Date(now)
  today.setHours(0, 0, 0, 0)

  let streak = 0
  let current = today

  for (const dateStr of uniqueDates) {
    const date = parseISO(dateStr)
    date.setHours(0, 0, 0, 0)

    const diffDays = Math.round((current.getTime() - date.getTime()) / (1000 * 60 * 60 * 24))

    if (diffDays === 0 || diffDays === 1) {
      streak += 1
      current = date
      continue
    }

    if (streak === 0 && diffDays > 1) {
      return 0
    }

    break
  }

  return streak
}

export function countUniqueActiveDaysThisWeek(dateKeys: string[], now = new Date()): number {
  const weekStart = startOfWeek(now, { weekStartsOn: 1 })
  const weekEnd = endOfWeek(now, { weekStartsOn: 1 })

  return uniqueSortedDateKeys(dateKeys).filter((dateKey) => {
    const date = parseISO(dateKey)
    return isWithinInterval(date, { start: weekStart, end: weekEnd })
  }).length
}

export function totalEntriesThisMonth<T extends { date: string }>(entries: T[], now = new Date()): number {
  const monthStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
  return entries.filter((entry) => entry.date.startsWith(monthStr)).length
}

export function sumXpThisWeek(events: XPEvent[], now = new Date()): number {
  const weekStart = startOfWeek(now, { weekStartsOn: 1 })
  const weekEnd = endOfWeek(now, { weekStartsOn: 1 })

  return events
    .filter((event) => isWithinInterval(parseISO(event.date), { start: weekStart, end: weekEnd }))
    .reduce((total, event) => total + event.amount, 0)
}

export function sumXpAllTime(events: XPEvent[]): number {
  return events.reduce((total, event) => total + event.amount, 0)
}

export function calculateStreak(entries: LogEntry[]): number {
  return calculateDateStreak(entries.map((entry) => entry.date))
}

export function daysMovedThisWeek(entries: LogEntry[]): number {
  return countUniqueActiveDaysThisWeek(entries.map((entry) => entry.date))
}

export function totalThisMonth(entries: LogEntry[]): number {
  return totalEntriesThisMonth(entries)
}
