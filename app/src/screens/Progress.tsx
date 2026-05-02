import { useLogEntries } from '../db/hooks'
import { ROUTINES } from '../data/routines'
import { daysMovedThisWeek, calculateStreak, totalThisMonth } from '../lib/streak'
import { formatShort, parseKey, toDateKey } from '../lib/dates'
import { startOfWeek, endOfWeek, addDays, format, isWithinInterval } from 'date-fns'
import type { LogEntry } from '../types'

function WeeklyRecap({ entries }: { entries: LogEntry[] }) {
  const now = new Date()
  const weekStart = startOfWeek(now, { weekStartsOn: 1 })
  const weekEnd = endOfWeek(now, { weekStartsOn: 1 })

  const thisWeekEntries = entries.filter(e => {
    const d = parseKey(e.date)
    return isWithinInterval(d, { start: weekStart, end: weekEnd })
  })

  if (thisWeekEntries.length === 0) return null

  // Count routines this week
  const counts: Record<string, number> = {}
  for (const e of thisWeekEntries) {
    counts[e.routineId] = (counts[e.routineId] ?? 0) + 1
  }

  const sortedRoutines = Object.entries(counts).sort((a, b) => b[1] - a[1])
  const topRoutineId = sortedRoutines[0][0]
  const topRoutineName = ROUTINES[topRoutineId as keyof typeof ROUTINES]?.name ?? topRoutineId
  const uniqueCount = sortedRoutines.length
  const totalCount = thisWeekEntries.length

  const headline =
    uniqueCount === 1
      ? `This week you showed up for ${topRoutineName}.`
      : `This week you showed up ${totalCount} ${totalCount === 1 ? 'time' : 'times'}.`

  const routineList = sortedRoutines
    .map(([id]) => ROUTINES[id as keyof typeof ROUTINES]?.name ?? id)
    .join(' · ')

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
      {uniqueCount > 1 && (
        <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
          {routineList}
        </p>
      )}
    </div>
  )
}

function weekSummaryText(count: number): string {
  if (count === 0) return 'Nothing logged this week yet.'
  if (count === 1) return 'Once this week.'
  if (count <= 3) return 'A few times this week.'
  if (count <= 5) return 'Most days this week.'
  return 'Every day this week.'
}

function Sparkline({ entries }: { entries: LogEntry[] }) {
  const entryDates = new Set(entries.map(e => e.date))
  const today = new Date()

  const weeks = [0, 1, 2, 3].map(weeksAgo => {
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
        {weeks.map(week => (
          <div key={week.label} className="flex items-center gap-3">
            <span className="text-xs w-20 flex-shrink-0" style={{ color: 'var(--text-muted)' }}>
              {week.label}
            </span>
            <div className="flex gap-1.5">
              {week.days.map(day => (
                <div
                  key={day.key}
                  title={day.key}
                  className="rounded-full"
                  style={{
                    width: 10,
                    height: 10,
                    background: day.filled
                      ? 'var(--accent)'
                      : 'rgba(200, 168, 216, 0.15)',
                    opacity: day.filled ? 1 : 1,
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
  const entries = useLogEntries()
  const showStreaks = localStorage.getItem('showStreaks') !== 'false'
  const thisWeek = daysMovedThisWeek(entries)
  const streak = calculateStreak(entries)
  const monthCount = totalThisMonth(entries)
  const lastEntry = entries[0]
  const allTimeCount = entries.length

  return (
    <div className="min-h-full px-4 pt-8 pb-4">
      <div className="mb-6">
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Overview</p>
        <h1 className="text-3xl font-medium mt-1" style={{ fontFamily: 'Cormorant, Georgia, serif', color: 'var(--text)' }}>
          Progress
        </h1>
      </div>

      {entries.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-base" style={{ color: 'var(--text-muted)' }}>
            Mark your first session done and it'll show up here.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {/* Weekly recap */}
          <WeeklyRecap entries={entries} />

          {/* This week */}
          <div className="rounded-2xl p-5" style={{ background: 'var(--surface)' }}>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>This week</p>
            <p className="text-4xl font-medium mt-1" style={{ color: 'var(--accent)', fontFamily: 'Cormorant, Georgia, serif' }}>
              {thisWeek}
            </p>
            <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
              {weekSummaryText(thisWeek)}
            </p>
          </div>

          {/* Month + streak row */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl p-4" style={{ background: 'var(--surface)' }}>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>This month</p>
              <p className="text-3xl font-medium mt-1" style={{ color: 'var(--text)', fontFamily: 'Cormorant, Georgia, serif' }}>
                {monthCount}
              </p>
              <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>sessions</p>
            </div>
            {showStreaks && (
              <div className="rounded-2xl p-4" style={{ background: 'var(--surface)' }}>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Streak</p>
                <p className="text-3xl font-medium mt-1" style={{ color: 'var(--text)', fontFamily: 'Cormorant, Georgia, serif' }}>
                  {streak}
                </p>
                <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>days in a row</p>
              </div>
            )}
          </div>

          {/* All-time tile */}
          <div className="rounded-2xl p-4" style={{ background: 'var(--surface)' }}>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>All time</p>
            <p className="text-3xl font-medium mt-1" style={{ color: 'var(--text)', fontFamily: 'Cormorant, Georgia, serif' }}>
              {allTimeCount}
            </p>
            <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>sessions logged</p>
          </div>

          {/* Sparkline */}
          <Sparkline entries={entries} />

          {/* Last session */}
          {lastEntry && (
            <div className="rounded-2xl p-5" style={{ background: 'var(--surface)' }}>
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Last session</p>
              <p className="text-base font-medium mt-1" style={{ color: 'var(--text)' }}>
                {ROUTINES[lastEntry.routineId].name}
              </p>
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                {formatShort(parseKey(lastEntry.date))}
              </p>
            </div>
          )}

          <p className="text-xs text-center px-4 py-2" style={{ color: 'var(--text-muted)', opacity: 0.5 }}>
            All counts include every kind of day — red, walk, rest. It all counts.
          </p>
        </div>
      )}
    </div>
  )
}
