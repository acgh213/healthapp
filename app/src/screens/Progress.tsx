import { addDays, format, endOfWeek, isWithinInterval, startOfWeek } from 'date-fns'
import { useMemo } from 'react'
import { useRecentActionLogEntries, useRecentLogEntries, useXpEvents } from '../db/hooks'
import { ROUTINES } from '../data/routines'
import {
  calculateDateStreak,
  countUniqueActiveDaysThisWeek,
  sumXpAllTime,
  sumXpThisWeek,
  totalEntriesThisMonth,
} from '../lib/streak'
import { formatShort, parseKey, toDateKey } from '../lib/dates'
import type { ActionLogEntry, LogEntry } from '../types'

const PROGRESS_ENTRY_LIMIT = 120

const CATEGORY_LABELS: Record<ActionLogEntry['category'], string> = {
  meds: 'meds',
  hydration: 'water',
  mobility: 'mobility',
  walk: 'walks',
  meal: 'meals',
  hygiene: 'hygiene',
  care: 'care',
  rest: 'rest',
  movement: 'movement',
  chore: 'chores',
}

function weekSummaryText(count: number): string {
  if (count === 0) return 'No contact this week yet.'
  if (count === 1) return 'One day counted this week.'
  if (count <= 3) return 'A few days counted this week.'
  if (count <= 5) return 'Most days counted this week.'
  return 'Every day counted this week.'
}

function buildActivityDates(actionEntries: ActionLogEntry[], legacyEntries: LogEntry[]): string[] {
  return [...actionEntries.map((entry) => entry.date), ...legacyEntries.map((entry) => entry.date)]
}

function WeeklyRecap({ actionEntries, legacyEntries, activeDays, xpThisWeek }: {
  actionEntries: ActionLogEntry[]
  legacyEntries: LogEntry[]
  activeDays: number
  xpThisWeek: number
}) {
  const now = new Date()
  const weekStart = startOfWeek(now, { weekStartsOn: 1 })
  const weekEnd = endOfWeek(now, { weekStartsOn: 1 })

  const thisWeekActions = actionEntries.filter((entry) => {
    const date = parseKey(entry.date)
    return isWithinInterval(date, { start: weekStart, end: weekEnd })
  })

  if (thisWeekActions.length > 0) {
    const categoryCounts: Partial<Record<ActionLogEntry['category'], number>> = {}
    for (const entry of thisWeekActions) {
      categoryCounts[entry.category] = (categoryCounts[entry.category] ?? 0) + 1
    }

    const topCategories = Object.entries(categoryCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([category]) => CATEGORY_LABELS[category as ActionLogEntry['category']])
      .join(' · ')

    const headline =
      thisWeekActions.length === 1
        ? `This week you counted one real thing.`
        : `This week you logged ${thisWeekActions.length} real things across ${activeDays} days.`

    return (
      <div
        className="rounded-2xl p-5"
        style={{
          background: 'rgba(200, 168, 216, 0.06)',
          border: '1px solid rgba(200, 168, 216, 0.12)',
        }}
      >
        <p
          className="text-xl font-medium"
          style={{ fontFamily: 'Cormorant, Georgia, serif', color: 'var(--text)' }}
        >
          {headline}
        </p>
        <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
          {xpThisWeek} XP this week{topCategories ? ` · Mostly ${topCategories}` : ''}
        </p>
      </div>
    )
  }

  const thisWeekLegacy = legacyEntries.filter((entry) => {
    const date = parseKey(entry.date)
    return isWithinInterval(date, { start: weekStart, end: weekEnd })
  })

  if (thisWeekLegacy.length === 0) return null

  const names = [...new Set(thisWeekLegacy.map((entry) => ROUTINES[entry.routineId].name))].join(' · ')

  return (
    <div
      className="rounded-2xl p-5"
      style={{
        background: 'rgba(200, 168, 216, 0.06)',
        border: '1px solid rgba(200, 168, 216, 0.12)',
      }}
    >
      <p
        className="text-xl font-medium"
        style={{ fontFamily: 'Cormorant, Georgia, serif', color: 'var(--text)' }}
      >
        Legacy sessions still count while the app migrates.
      </p>
      <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
        {names}
      </p>
    </div>
  )
}

function Sparkline({ dateKeys }: { dateKeys: string[] }) {
  const entryDates = new Set(dateKeys)
  const today = new Date()

  const weeks = [0, 1, 2, 3].map((weeksAgo) => {
    const ref = new Date(today)
    ref.setDate(ref.getDate() - weeksAgo * 7)
    const monday = startOfWeek(ref, { weekStartsOn: 1 })
    const days = Array.from({ length: 7 }, (_, i) => {
      const day = addDays(monday, i)
      const key = toDateKey(day)
      return { key, label: format(day, 'EEEEE'), filled: entryDates.has(key) }
    })
    const label = weeksAgo === 0 ? 'This week' : weeksAgo === 1 ? 'Last week' : `${weeksAgo} weeks ago`
    return { label, days }
  })

  return (
    <div className="rounded-2xl p-5" style={{ background: 'var(--surface)' }}>
      <p className="text-sm mb-3" style={{ color: 'var(--text-muted)' }}>Activity</p>
      <div className="flex flex-col gap-3">
        {weeks.map((week) => (
          <div key={week.label} className="flex items-center gap-3">
            <span className="text-xs w-20 flex-shrink-0" style={{ color: 'var(--text-muted)' }}>
              {week.label}
            </span>
            <div className="flex gap-1.5">
              {week.days.map((day) => (
                <div
                  key={day.key}
                  title={`${day.key} ${day.label}`}
                  className="rounded-full"
                  style={{
                    width: 10,
                    height: 10,
                    background: day.filled ? 'var(--accent)' : 'rgba(200, 168, 216, 0.15)',
                  }}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export function Progress() {
  const actionEntries = useRecentActionLogEntries(PROGRESS_ENTRY_LIMIT)
  const legacyEntries = useRecentLogEntries(PROGRESS_ENTRY_LIMIT)
  const xpEvents = useXpEvents()
  const showStreaks = localStorage.getItem('showStreaks') !== 'false'

  const activityDates = useMemo(
    () => buildActivityDates(actionEntries, legacyEntries),
    [actionEntries, legacyEntries]
  )

  const thisWeek = countUniqueActiveDaysThisWeek(activityDates)
  const streak = calculateDateStreak(activityDates)
  const xpThisWeek = sumXpThisWeek(xpEvents)
  const allTimeXp = sumXpAllTime(xpEvents)
  const monthCount = totalEntriesThisMonth([...actionEntries, ...legacyEntries])
  const lastAction = actionEntries[0]
  const lastLegacy = legacyEntries[0]
  const lastLoggedTitle = lastAction ? lastAction.title : lastLegacy ? ROUTINES[lastLegacy.routineId].name : null
  const lastLoggedDate = lastAction?.date ?? lastLegacy?.date
  const hasAnyActivity = activityDates.length > 0

  return (
    <div className="min-h-full px-4 pt-8 pb-4">
      <div className="mb-6">
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Overview</p>
        <h1 className="text-3xl font-medium mt-1" style={{ fontFamily: 'Cormorant, Georgia, serif', color: 'var(--text)' }}>
          Progress
        </h1>
      </div>

      {!hasAnyActivity ? (
        <div className="text-center py-16">
          <p className="text-base" style={{ color: 'var(--text-muted)' }}>
            Log a few real-world actions and they’ll show up here.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <WeeklyRecap
            actionEntries={actionEntries}
            legacyEntries={legacyEntries}
            activeDays={thisWeek}
            xpThisWeek={xpThisWeek}
          />

          <div className="rounded-2xl p-5" style={{ background: 'var(--surface)' }}>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Days with contact this week</p>
            <p className="text-4xl font-medium mt-1" style={{ color: 'var(--accent)', fontFamily: 'Cormorant, Georgia, serif' }}>
              {thisWeek}
            </p>
            <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
              {weekSummaryText(thisWeek)}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl p-4" style={{ background: 'var(--surface)' }}>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>XP this week</p>
              <p className="text-3xl font-medium mt-1" style={{ color: 'var(--text)', fontFamily: 'Cormorant, Georgia, serif' }}>
                {xpThisWeek}
              </p>
              <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>earned</p>
            </div>
            <div className="rounded-2xl p-4" style={{ background: 'var(--surface)' }}>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>This month</p>
              <p className="text-3xl font-medium mt-1" style={{ color: 'var(--text)', fontFamily: 'Cormorant, Georgia, serif' }}>
                {monthCount}
              </p>
              <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>moments logged</p>
            </div>
            {showStreaks && (
              <div className="rounded-2xl p-4" style={{ background: 'var(--surface)' }}>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Streak</p>
                <p className="text-3xl font-medium mt-1" style={{ color: 'var(--text)', fontFamily: 'Cormorant, Georgia, serif' }}>
                  {streak}
                </p>
                <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>days in contact</p>
              </div>
            )}
            <div className="rounded-2xl p-4" style={{ background: 'var(--surface)' }}>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>All-time XP</p>
              <p className="text-3xl font-medium mt-1" style={{ color: 'var(--text)', fontFamily: 'Cormorant, Georgia, serif' }}>
                {allTimeXp}
              </p>
              <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>banked</p>
            </div>
          </div>

          <Sparkline dateKeys={activityDates} />

          {lastLoggedTitle && lastLoggedDate && (
            <div className="rounded-2xl p-5" style={{ background: 'var(--surface)' }}>
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Last logged</p>
              <p className="text-base font-medium mt-1" style={{ color: 'var(--text)' }}>
                {lastLoggedTitle}
              </p>
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                {formatShort(parseKey(lastLoggedDate))}
              </p>
            </div>
          )}

          <p className="text-xs text-center px-4 py-2" style={{ color: 'var(--text-muted)', opacity: 0.65 }}>
            Rest counted. Tiny versions counted. Coming back counted.
          </p>
        </div>
      )}
    </div>
  )
}
