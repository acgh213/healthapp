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
