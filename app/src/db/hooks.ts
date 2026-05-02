import { useLiveQuery } from 'dexie-react-hooks'
import { db } from './schema'
import type { Checkin, CustomRoutine, EnergyLevel, LogEntry, Routine, RoutineId } from '../types'
import { ROUTINES } from '../data/routines'

export function useCheckinForDate(dateKey: string): Checkin | undefined {
  return useLiveQuery(() => db.checkins.get(dateKey), [dateKey])
}

export function useLogEntries(): LogEntry[] {
  return useLiveQuery(
    () => db.log.orderBy('completedAt').reverse().toArray(),
    [],
    []
  )
}

export function useRecentLogEntries(limit: number): LogEntry[] {
  return useLiveQuery(
    () => db.log.orderBy('completedAt').reverse().limit(limit).toArray(),
    [limit],
    []
  )
}

export async function upsertCheckin(checkin: Checkin): Promise<void> {
  await db.checkins.put(checkin)
}

export async function markDone(
  dateKey: string,
  energyLevel: EnergyLevel,
  routineId: RoutineId,
  note?: string
): Promise<void> {
  const now = Date.now()

  const existing = await db.checkins.get(dateKey)
  const checkin: Checkin = {
    date: dateKey,
    energyLevel,
    routineId,
    completed: true,
    note: note ?? existing?.note,
    completedAt: now,
    updatedAt: now,
  }

  const entry: LogEntry = {
    id: crypto.randomUUID(),
    date: dateKey,
    routineId,
    energyLevel,
    note: checkin.note,
    completedAt: now,
  }

  await db.transaction('rw', db.checkins, db.log, async () => {
    await db.checkins.put(checkin)
    await db.log.add(entry)
  })
}

export async function updateCheckinNote(dateKey: string, note: string): Promise<void> {
  await db.checkins.where('date').equals(dateKey).modify({ note, updatedAt: Date.now() })
}

// Returns custom version from DB if it exists, otherwise falls back to hardcoded base routine
export function useRoutine(id: RoutineId): CustomRoutine | Routine {
  const custom = useLiveQuery(() => db.customRoutines.get(id), [id])
  return custom ?? ROUTINES[id]
}

export function useAllRoutines(): Record<RoutineId, CustomRoutine | Routine> {
  const customs = useLiveQuery(() => db.customRoutines.toArray(), [], [])
  const customMap = Object.fromEntries(customs.map(r => [r.id, r]))
  return {
    'daily-min': customMap['daily-min'] ?? ROUTINES['daily-min'],
    'day-a': customMap['day-a'] ?? ROUTINES['day-a'],
    'day-b': customMap['day-b'] ?? ROUTINES['day-b'],
    'day-c': customMap['day-c'] ?? ROUTINES['day-c'],
    'walk-stretch': customMap['walk-stretch'] ?? ROUTINES['walk-stretch'],
    'rest': customMap['rest'] ?? ROUTINES['rest'],
  }
}

export async function saveCustomRoutine(routine: CustomRoutine): Promise<void> {
  await db.customRoutines.put({ ...routine, updatedAt: Date.now() })
}

export async function resetRoutineToDefault(id: RoutineId): Promise<void> {
  await db.customRoutines.delete(id)
}
