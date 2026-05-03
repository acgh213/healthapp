import Dexie, { type Table } from 'dexie'
import type {
  ActionLogEntry,
  Checkin,
  CustomRoutine,
  GuidanceSuggestion,
  LogEntry,
  QuestDefinition,
  XPEvent,
} from '../types'

export const DB_NAME = 'goddess-routine'

// Version history — never modify existing versions after data exists
// v1: initial schema
// v2: add customRoutines table
// v3: add action-first log / xp / quests / guidance scaffolding

class RoutineDB extends Dexie {
  checkins!: Table<Checkin, string> // primary key: date string
  log!: Table<LogEntry, string> // primary key: id string
  customRoutines!: Table<CustomRoutine, string> // primary key: id string
  actionLog!: Table<ActionLogEntry, string> // primary key: id string
  xpEvents!: Table<XPEvent, string> // primary key: id string
  questDefinitions!: Table<QuestDefinition, string> // primary key: id string
  guidanceSuggestions!: Table<GuidanceSuggestion, string> // primary key: id string

  constructor() {
    super(DB_NAME)
    this.version(1).stores({
      checkins: 'date',
      log: 'id, date, completedAt',
    })
    this.version(2).stores({
      checkins: 'date',
      log: 'id, date, completedAt',
      customRoutines: 'id, updatedAt',
    })
    this.version(3).stores({
      checkins: 'date',
      log: 'id, date, completedAt',
      customRoutines: 'id, updatedAt',
      actionLog: 'id, date, completedAt, category, questId, [date+category]',
      xpEvents: 'id, date, occurredAt, actionLogId, reason',
      questDefinitions: 'id, category, active, sortOrder',
      guidanceSuggestions: 'id, date, status, questId, [date+status]',
    })
  }
}

export const db = new RoutineDB()
