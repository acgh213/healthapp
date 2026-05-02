import Dexie, { type Table } from 'dexie'
import type { Checkin, CustomRoutine, LogEntry } from '../types'

// Version history — never modify existing versions after data exists
// v1: initial schema
// v2: add customRoutines table

class RoutineDB extends Dexie {
  checkins!: Table<Checkin, string>  // primary key: date string
  log!: Table<LogEntry, string>      // primary key: id string
  customRoutines!: Table<CustomRoutine, string>  // primary key: id string

  constructor() {
    super('goddess-routine')
    this.version(1).stores({
      checkins: 'date',                    // date is PK
      log: 'id, date, completedAt',        // id PK; date + completedAt indexed
    })
    this.version(2).stores({
      checkins: 'date',
      log: 'id, date, completedAt',
      customRoutines: 'id, updatedAt',
    })
  }
}

export const db = new RoutineDB()
