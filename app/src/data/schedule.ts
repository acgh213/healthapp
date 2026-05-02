import type { RoutineId } from '../types'

// getDay() returns: 0=Sun, 1=Mon, 2=Tue, 3=Wed, 4=Thu, 5=Fri, 6=Sat
const DEFAULT_SCHEDULE: Record<number, RoutineId> = {
  0: 'rest',
  1: 'day-a',
  2: 'walk-stretch',
  3: 'day-b',
  4: 'walk-stretch',
  5: 'day-c',
  6: 'rest',
}

export function getScheduledRoutineId(date: Date): RoutineId {
  try {
    const raw = localStorage.getItem('scheduleOverride')
    if (raw) {
      const overrides: Record<string, RoutineId> = JSON.parse(raw)
      const day = date.getDay()
      if (overrides[day]) return overrides[day]
    }
  } catch {
    // ignore malformed localStorage
  }
  return DEFAULT_SCHEDULE[date.getDay()]
}

export const ROUTINE_ORDER: RoutineId[] = [
  'day-a',
  'day-b',
  'day-c',
  'walk-stretch',
  'daily-min',
  'rest',
]
