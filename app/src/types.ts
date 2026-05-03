export type EnergyLevel = 'green' | 'yellow' | 'red'

export type RoutineId = 'daily-min' | 'day-a' | 'day-b' | 'day-c' | 'walk-stretch' | 'rest'

export interface Exercise {
  name: string
  prescription: string
  notes?: string
  tags?: ReadonlyArray<'posture' | 'glutes' | 'core' | 'shoulders' | 'mobility'>
  restSeconds?: number   // per-exercise rest timer override
}

export interface Routine {
  id: RoutineId
  name: string
  purpose: string
  why: string
  warmup: Exercise[]
  main: {
    green: Exercise[]
    yellow: Exercise[]
    red: Exercise[]
  }
  finisher?: Exercise[]
}

export interface Checkin {
  date: string          // 'YYYY-MM-DD' local time
  energyLevel: EnergyLevel
  routineId: RoutineId
  completed: boolean
  note?: string
  completedAt?: number
  updatedAt: number
}

export interface LogEntry {
  id: string
  date: string
  routineId: RoutineId
  energyLevel: EnergyLevel
  note?: string
  completedAt: number
}

export interface Settings {
  theme: 'dark'
  showStreaks: boolean
  displayName: string
}

export interface CustomExercise extends Exercise {
  id: string
}

export interface CustomRoutine {
  id: RoutineId
  name: string
  purpose: string
  why: string
  warmup: CustomExercise[]
  main: { green: CustomExercise[]; yellow: CustomExercise[]; red: CustomExercise[] }
  finisher?: CustomExercise[]
  updatedAt: number
}

export interface ScheduleOverride {
  [day: number]: RoutineId
}

export interface TimerPreset {
  id: string
  label: string
  seconds: number
}

export type QuestCategory =
  | 'meds'
  | 'hydration'
  | 'mobility'
  | 'walk'
  | 'meal'
  | 'hygiene'
  | 'care'
  | 'rest'
  | 'movement'
  | 'chore'

export type ActionCategory = QuestCategory

export type ActionIntensity = 'tiny' | 'standard' | 'big' | 'recovery'

export type ActionSource = 'quick-log' | 'quest' | 'guidance' | 'legacy-migration'

export interface QuestDefinition {
  id: string
  title: string
  category: QuestCategory
  description: string
  suggestedXp: number
  defaultIntensity: ActionIntensity
  tags: string[]
  active: boolean
  sortOrder: number
  createdAt: number
  updatedAt: number
}

export interface ActionLogEntry {
  id: string
  date: string
  category: ActionCategory
  title: string
  note?: string
  questId?: string
  intensity: ActionIntensity
  xpAwarded: number
  source: ActionSource
  tags: string[]
  completedAt: number
  createdAt: number
}

export type XPEventReason = 'tiny-action' | 'completed-action' | 'big-action' | 'intentional-rest' | 'return-bonus'

export interface XPEvent {
  id: string
  date: string
  amount: number
  reason: XPEventReason
  actionLogId?: string
  occurredAt: number
  createdAt: number
}

export interface ResilientStreakState {
  currentStreak: number
  longestStreak: number
  lastActiveDate?: string
  lastGraceDate?: string
  returnCount: number
  updatedAt: number
}

export interface GuidanceSuggestion {
  id: string
  date: string
  title: string
  note?: string
  questId?: string
  category?: QuestCategory
  status: 'available' | 'done' | 'skipped' | 'moved'
  createdAt: number
  updatedAt: number
}

export interface LogActionInput {
  date: string
  category: ActionCategory
  title: string
  note?: string
  questId?: string
  intensity?: ActionIntensity
  source?: ActionSource
  tags?: string[]
}
