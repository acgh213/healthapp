import { describe, expect, it } from 'vitest'
import type { XPEvent } from '../types'
import { calculateDateStreak, countUniqueActiveDaysThisWeek, sumXpThisWeek, totalEntriesThisMonth } from './streak'

function xpEvent(date: string, amount: number): XPEvent {
  return {
    id: `${date}-${amount}`,
    date,
    amount,
    reason: 'tiny-action',
    occurredAt: Date.parse(`${date}T12:00:00Z`),
    createdAt: Date.parse(`${date}T12:00:00Z`),
  }
}

describe('action-first progress helpers', () => {
  it('calculates a streak from unique activity dates', () => {
    const result = calculateDateStreak(
      ['2026-05-02', '2026-05-02', '2026-05-01', '2026-04-30'],
      new Date('2026-05-02T18:00:00Z')
    )

    expect(result).toBe(3)
  })

  it('counts unique active days this week', () => {
    const result = countUniqueActiveDaysThisWeek(
      ['2026-05-02', '2026-05-01', '2026-05-01', '2026-04-27', '2026-04-25'],
      new Date('2026-05-02T18:00:00Z')
    )

    expect(result).toBe(3)
  })

  it('sums xp events for the current week', () => {
    const result = sumXpThisWeek(
      [
        xpEvent('2026-05-02', 5),
        xpEvent('2026-05-01', 15),
        xpEvent('2026-04-28', 5),
        xpEvent('2026-04-20', 25),
      ],
      new Date('2026-05-02T18:00:00Z')
    )

    expect(result).toBe(25)
  })

  it('counts entries in the current month', () => {
    const result = totalEntriesThisMonth(
      [
        { date: '2026-05-02' },
        { date: '2026-05-01' },
        { date: '2026-04-30' },
      ],
      new Date('2026-05-02T18:00:00Z')
    )

    expect(result).toBe(2)
  })
})
