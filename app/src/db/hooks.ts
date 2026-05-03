import { useLiveQuery } from 'dexie-react-hooks'
import { db } from './schema'
import type {
  ActionIntensity,
  ActionLogEntry,
  Checkin,
  CustomRoutine,
  EnergyLevel,
  GuidanceSuggestion,
  LogActionInput,
  LogEntry,
  QuestDefinition,
  Routine,
  RoutineId,
  XPEvent,
  XPEventReason,
} from '../types'
import { ROUTINES } from '../data/routines'

const STARTER_QUESTS: Omit<QuestDefinition, 'createdAt' | 'updatedAt'>[] = [
  {
    id: 'quest-meds',
    title: 'Take meds',
    category: 'meds',
    description: 'Maintenance counts. Taking the meds is a real action.',
    suggestedXp: 5,
    defaultIntensity: 'tiny',
    tags: ['maintenance', 'body'],
    active: true,
    sortOrder: 10,
  },
  {
    id: 'quest-water',
    title: 'Drink water',
    category: 'hydration',
    description: 'A small rescue mission for the mortal vessel.',
    suggestedXp: 5,
    defaultIntensity: 'tiny',
    tags: ['hydration', 'reset'],
    active: true,
    sortOrder: 20,
  },
  {
    id: 'quest-dog-out',
    title: 'Take the dog out',
    category: 'walk',
    description: 'Outside still counts even if it is not branded as exercise.',
    suggestedXp: 15,
    defaultIntensity: 'standard',
    tags: ['outside', 'care'],
    active: true,
    sortOrder: 30,
  },
  {
    id: 'quest-stretch',
    title: 'Stretch for five minutes',
    category: 'mobility',
    description: 'Tiny mobility is still a real return to the body.',
    suggestedXp: 5,
    defaultIntensity: 'tiny',
    tags: ['mobility', 'achilles'],
    active: true,
    sortOrder: 40,
  },
  {
    id: 'quest-rest',
    title: 'Intentional rest',
    category: 'rest',
    description: 'Stopping before you crater is also health behavior.',
    suggestedXp: 5,
    defaultIntensity: 'recovery',
    tags: ['recovery', 'grace'],
    active: true,
    sortOrder: 50,
  },
]

function createId(): string {
  if (globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID()
  }

  return `id-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

export function getXpForIntensity(intensity: ActionIntensity): number {
  switch (intensity) {
    case 'tiny':
      return 5
    case 'standard':
      return 15
    case 'big':
      return 25
    case 'recovery':
      return 5
    default: {
      const exhaustiveCheck: never = intensity
      return exhaustiveCheck
    }
  }
}

function getXpReason(intensity: ActionIntensity): XPEventReason {
  switch (intensity) {
    case 'tiny':
      return 'tiny-action'
    case 'standard':
      return 'completed-action'
    case 'big':
      return 'big-action'
    case 'recovery':
      return 'intentional-rest'
    default: {
      const exhaustiveCheck: never = intensity
      return exhaustiveCheck
    }
  }
}

export function useCheckinForDate(dateKey: string): Checkin | undefined {
  return useLiveQuery(() => db.checkins.get(dateKey), [dateKey])
}

export function useLogEntries(): LogEntry[] {
  return useLiveQuery(() => db.log.orderBy('completedAt').reverse().toArray(), [], [])
}

export function useRecentLogEntries(limit: number): LogEntry[] {
  return useLiveQuery(() => db.log.orderBy('completedAt').reverse().limit(limit).toArray(), [limit], [])
}

export function useActionLogEntries(): ActionLogEntry[] {
  return useLiveQuery(() => db.actionLog.orderBy('completedAt').reverse().toArray(), [], [])
}

export function useRecentActionLogEntries(limit: number): ActionLogEntry[] {
  return useLiveQuery(() => db.actionLog.orderBy('completedAt').reverse().limit(limit).toArray(), [limit], [])
}

export function useQuestDefinitions(activeOnly = true): QuestDefinition[] {
  return useLiveQuery(
    async () => {
      const quests = activeOnly
        ? await db.questDefinitions.where('active').equals(1).sortBy('sortOrder')
        : await db.questDefinitions.orderBy('sortOrder').toArray()
      return quests
    },
    [activeOnly],
    []
  )
}

export function useXpEvents(): XPEvent[] {
  return useLiveQuery(() => db.xpEvents.orderBy('occurredAt').reverse().toArray(), [], [])
}

export function useGuidanceSuggestions(dateKey: string): GuidanceSuggestion[] {
  return useLiveQuery(() => db.guidanceSuggestions.where('date').equals(dateKey).sortBy('updatedAt'), [dateKey], [])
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

  await db.transaction('rw', db.checkins, db.log, async () => {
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
      id: createId(),
      date: dateKey,
      routineId,
      energyLevel,
      note: checkin.note,
      completedAt: now,
    }

    await db.checkins.put(checkin)
    await db.log.add(entry)
  })
}

export async function updateCheckinNote(dateKey: string, note: string): Promise<void> {
  const updatedAt = Date.now()

  await db.transaction('rw', db.checkins, db.log, async () => {
    await db.checkins.where('date').equals(dateKey).modify({ note, updatedAt })
    await db.log.where('date').equals(dateKey).modify({ note })
  })
}

// Returns custom version from DB if it exists, otherwise falls back to hardcoded base routine
export function useRoutine(id: RoutineId): CustomRoutine | Routine {
  const custom = useLiveQuery(() => db.customRoutines.get(id), [id])
  return custom ?? ROUTINES[id]
}

export function useAllRoutines(): Record<RoutineId, CustomRoutine | Routine> {
  const customs = useLiveQuery(() => db.customRoutines.toArray(), [], [])
  const customMap = Object.fromEntries(customs.map((routine) => [routine.id, routine]))
  return {
    'daily-min': customMap['daily-min'] ?? ROUTINES['daily-min'],
    'day-a': customMap['day-a'] ?? ROUTINES['day-a'],
    'day-b': customMap['day-b'] ?? ROUTINES['day-b'],
    'day-c': customMap['day-c'] ?? ROUTINES['day-c'],
    'walk-stretch': customMap['walk-stretch'] ?? ROUTINES['walk-stretch'],
    rest: customMap.rest ?? ROUTINES.rest,
  }
}

export async function saveCustomRoutine(routine: CustomRoutine): Promise<void> {
  await db.customRoutines.put({ ...routine, updatedAt: Date.now() })
}

export async function resetRoutineToDefault(id: RoutineId): Promise<void> {
  await db.customRoutines.delete(id)
}

export async function seedQuestDefinitions(): Promise<void> {
  const existingCount = await db.questDefinitions.count()
  if (existingCount > 0) {
    return
  }

  const now = Date.now()
  await db.questDefinitions.bulkPut(
    STARTER_QUESTS.map((quest) => ({
      ...quest,
      createdAt: now,
      updatedAt: now,
    }))
  )
}

export async function listXpEvents(): Promise<XPEvent[]> {
  return db.xpEvents.orderBy('occurredAt').reverse().toArray()
}

export async function logActionEntry(input: LogActionInput): Promise<ActionLogEntry> {
  const now = Date.now()
  const intensity = input.intensity ?? 'standard'
  const xpAwarded = getXpForIntensity(intensity)

  const entry: ActionLogEntry = {
    id: createId(),
    date: input.date,
    category: input.category,
    title: input.title,
    note: input.note,
    questId: input.questId,
    intensity,
    xpAwarded,
    source: input.source ?? 'quick-log',
    tags: input.tags ?? [],
    completedAt: now,
    createdAt: now,
  }

  const xpEvent: XPEvent = {
    id: createId(),
    date: input.date,
    amount: xpAwarded,
    reason: getXpReason(intensity),
    actionLogId: entry.id,
    occurredAt: now,
    createdAt: now,
  }

  await db.transaction('rw', db.actionLog, db.xpEvents, async () => {
    await db.actionLog.add(entry)
    await db.xpEvents.add(xpEvent)
  })

  return entry
}
