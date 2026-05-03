import 'fake-indexeddb/auto'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { db } from './schema'
import { listXpEvents, logActionEntry, markDone, seedQuestDefinitions, updateCheckinNote } from './hooks'

async function resetDb() {
  db.close()
  await db.delete()
  await db.open()
}

describe('action-first Dexie scaffolding', () => {
  beforeEach(async () => {
    await resetDb()
  })

  afterEach(async () => {
    await resetDb()
  })

  it('seeds quest definitions idempotently', async () => {
    await seedQuestDefinitions()
    await seedQuestDefinitions()

    const quests = await db.questDefinitions.orderBy('sortOrder').toArray()

    expect(quests.length).toBeGreaterThan(3)
    expect(new Set(quests.map((quest) => quest.id)).size).toBe(quests.length)
    expect(quests).toHaveLength(5)
    expect(quests.some((quest) => quest.category === 'rest')).toBe(true)
    expect(quests.some((quest) => quest.category === 'meds')).toBe(true)
  })

  it('logs a gentle action and awards xp without touching legacy routine flow', async () => {
    const entry = await logActionEntry({
      date: '2026-05-02',
      category: 'meds',
      title: 'Took evening meds',
      intensity: 'tiny',
      source: 'quick-log',
    })

    const storedEntry = await db.actionLog.get(entry.id)
    const xpEvents = await listXpEvents()
    const legacyCheckins = await db.checkins.toArray()
    const legacyLog = await db.log.toArray()

    expect(storedEntry?.title).toBe('Took evening meds')
    expect(storedEntry?.xpAwarded).toBe(5)
    expect(xpEvents).toHaveLength(1)
    expect(xpEvents[0].actionLogId).toBe(entry.id)
    expect(xpEvents[0].amount).toBe(5)
    expect(legacyCheckins).toHaveLength(0)
    expect(legacyLog).toHaveLength(0)
  })

  it('counts intentional rest as a valid logged action', async () => {
    const entry = await logActionEntry({
      date: '2026-05-03',
      category: 'rest',
      title: 'Laid down instead of pushing through',
      intensity: 'recovery',
      source: 'quick-log',
      note: 'Achilles felt cranky',
    })

    const xpEvents = await listXpEvents()

    expect(entry.category).toBe('rest')
    expect(entry.xpAwarded).toBe(5)
    expect(xpEvents[0].reason).toBe('intentional-rest')
  })

  it('keeps legacy log notes in sync when a completed checkin note changes', async () => {
    await markDone('2026-05-04', 'yellow', 'walk-stretch', 'Before note edit')
    await updateCheckinNote('2026-05-04', 'After note edit')

    const [legacyEntry] = await db.log.orderBy('completedAt').reverse().toArray()
    const updatedCheckin = await db.checkins.get('2026-05-04')

    expect(updatedCheckin?.note).toBe('After note edit')
    expect(legacyEntry?.note).toBe('After note edit')
  })
})
