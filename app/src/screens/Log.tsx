import { useMemo, useState } from 'react'
import { getXpForIntensity, logActionEntry, useRecentActionLogEntries, useRecentLogEntries } from '../db/hooks'
import { ROUTINES } from '../data/routines'
import { parseKey, toDateKey } from '../lib/dates'
import { format } from 'date-fns'
import { useToast } from '../App'
import type { ActionCategory, ActionIntensity, EnergyLevel, LogEntry } from '../types'

const ENERGY_COLORS: Record<EnergyLevel, string> = {
  green: 'var(--green)',
  yellow: 'var(--yellow)',
  red: 'var(--red)',
}

const ENERGY_LABELS: Record<EnergyLevel, string> = {
  green: 'Green',
  yellow: 'Yellow',
  red: 'Red',
}

interface QuickAction {
  id: string
  label: string
  title: string
  category: ActionCategory
  intensity: ActionIntensity
  note?: string
}

const QUICK_ACTIONS: QuickAction[] = [
  {
    id: 'quick-meds',
    label: 'Take meds',
    title: 'Took meds',
    category: 'meds',
    intensity: 'tiny',
  },
  {
    id: 'quick-water',
    label: 'Drink water',
    title: 'Drank water',
    category: 'hydration',
    intensity: 'tiny',
  },
  {
    id: 'quick-dog-out',
    label: 'Dog out',
    title: 'Took the dog out',
    category: 'walk',
    intensity: 'standard',
  },
  {
    id: 'quick-stretch',
    label: 'Stretch 5 min',
    title: 'Stretched for five minutes',
    category: 'mobility',
    intensity: 'tiny',
  },
  {
    id: 'quick-rest',
    label: 'Intentional rest',
    title: 'Took intentional rest',
    category: 'rest',
    intensity: 'recovery',
    note: 'Rest counted.',
  },
]

const LOG_SCREEN_ENTRY_LIMIT = 20

function formatDateHeader(dateKey: string): string {
  const date = parseKey(dateKey)
  const todayKey = toDateKey(new Date())
  if (dateKey === todayKey) return 'Today'
  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 1)
  if (dateKey === toDateKey(yesterday)) return 'Yesterday'
  return format(date, 'EEEE, MMMM d')
}

function formatXp(amount: number): string {
  return `+${amount} XP`
}

export function Log() {
  const legacyEntries = useRecentLogEntries(LOG_SCREEN_ENTRY_LIMIT)
  const actionEntries = useRecentActionLogEntries(LOG_SCREEN_ENTRY_LIMIT)
  const { showToast } = useToast()
  const [pendingActionId, setPendingActionId] = useState<string | null>(null)

  const groupedLegacyEntries = useMemo(
    () => legacyEntries.reduce<Record<string, LogEntry[]>>((acc, entry) => {
      if (!acc[entry.date]) acc[entry.date] = []
      acc[entry.date].push(entry)
      return acc
    }, {}),
    [legacyEntries]
  )

  const legacyDateKeys = useMemo(
    () => Object.keys(groupedLegacyEntries).sort((a, b) => b.localeCompare(a)),
    [groupedLegacyEntries]
  )

  const hasAnyEntries = actionEntries.length > 0 || legacyEntries.length > 0

  async function handleQuickAction(action: QuickAction) {
    setPendingActionId(action.id)
    try {
      const entry = await logActionEntry({
        date: toDateKey(new Date()),
        category: action.category,
        title: action.title,
        intensity: action.intensity,
        source: 'quick-log',
        note: action.note,
      })
      showToast(`${action.label} logged · ${formatXp(entry.xpAwarded)}`)
    } catch {
      showToast('Could not save that log entry. Try again.')
    } finally {
      setPendingActionId(null)
    }
  }

  return (
    <div className="min-h-full px-4 pt-8 pb-6">
      <div className="mb-6">
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Reality first</p>
        <h1 className="text-3xl font-medium mt-1" style={{ fontFamily: 'Cormorant, Georgia, serif', color: 'var(--text)' }}>
          Log
        </h1>
      </div>

      <div className="flex flex-col gap-4">
        <section className="rounded-2xl p-5" style={{ background: 'var(--surface)' }}>
          <div className="mb-4">
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Quick log</p>
            <p className="text-lg mt-1" style={{ color: 'var(--text)' }}>
              What did you do?
            </p>
            <p className="text-sm mt-1" style={{ color: 'var(--text-muted)', opacity: 0.8 }}>
              Tiny versions count. Maintenance counts. Rest counts.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {QUICK_ACTIONS.map((action) => {
              const isPending = pendingActionId === action.id
              return (
                <button
                  key={action.id}
                  type="button"
                  onClick={() => void handleQuickAction(action)}
                  disabled={isPending}
                  className="rounded-xl px-4 py-3 text-sm text-left transition-opacity disabled:opacity-60"
                  style={{
                    background: 'rgba(200, 168, 216, 0.08)',
                    border: '1px solid rgba(200, 168, 216, 0.14)',
                    color: 'var(--text)',
                  }}
                >
                  <span className="block font-medium">{action.label}</span>
                  <span className="block text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                    {formatXp(getXpForIntensity(action.intensity))}
                  </span>
                </button>
              )
            })}
          </div>
        </section>

        <section className="rounded-2xl p-5" style={{ background: 'var(--surface)' }}>
          <div className="mb-4">
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Logged reality</p>
            <p className="text-lg mt-1" style={{ color: 'var(--text)' }}>
              What actually happened
            </p>
          </div>

          {actionEntries.length === 0 ? (
            <div className="rounded-xl px-4 py-6" style={{ background: 'rgba(200, 168, 216, 0.04)' }}>
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                Nothing logged yet in the new flow.
              </p>
              <p className="text-sm mt-1" style={{ color: 'var(--text-muted)', opacity: 0.7 }}>
                Use the quick actions above and the day starts counting immediately.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {actionEntries.map((entry) => (
                <div
                  key={entry.id}
                  className="rounded-xl px-4 py-3"
                  style={{ background: 'rgba(200, 168, 216, 0.04)' }}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium" style={{ color: 'var(--text)' }}>
                        {entry.title}
                      </p>
                      <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                        {formatDateHeader(entry.date)} · {entry.category}
                      </p>
                      {entry.note && (
                        <p className="text-xs mt-1 italic" style={{ color: 'var(--text-muted)', opacity: 0.75 }}>
                          {entry.note}
                        </p>
                      )}
                    </div>
                    <span className="text-xs font-medium whitespace-nowrap" style={{ color: 'var(--accent)' }}>
                      {formatXp(entry.xpAwarded)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {legacyEntries.length > 0 && (
          <section className="rounded-2xl p-5" style={{ background: 'var(--surface)' }}>
            <div className="mb-4">
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Legacy routine history</p>
              <p className="text-sm mt-1" style={{ color: 'var(--text-muted)', opacity: 0.75 }}>
                Kept visible during migration so nothing disappears into the floorboards.
              </p>
            </div>

            <div className="flex flex-col gap-5">
              {legacyDateKeys.map((dateKey) => (
                <div key={dateKey}>
                  <p
                    className="text-xs font-medium uppercase tracking-wide mb-2 px-1"
                    style={{ color: 'var(--text-muted)', opacity: 0.7 }}
                  >
                    {formatDateHeader(dateKey)}
                  </p>
                  <div className="flex flex-col gap-2">
                    {groupedLegacyEntries[dateKey].map((entry) => {
                      const routine = ROUTINES[entry.routineId]
                      return (
                        <div
                          key={entry.id}
                          className="flex items-start gap-4 px-4 py-3 rounded-xl"
                          style={{ background: 'rgba(200, 168, 216, 0.04)' }}
                        >
                          <div className="flex flex-col items-center gap-1 flex-shrink-0 pt-0.5">
                            <span
                              className="w-2 h-2 rounded-full"
                              style={{ background: ENERGY_COLORS[entry.energyLevel] }}
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-sm font-medium" style={{ color: 'var(--text)' }}>
                                {routine.name}
                              </p>
                            </div>
                            <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                              {ENERGY_LABELS[entry.energyLevel]}
                            </p>
                            {entry.note && (
                              <p className="text-xs mt-1 italic" style={{ color: 'var(--text-muted)', opacity: 0.7 }}>
                                "{entry.note.length > 60 ? `${entry.note.slice(0, 60)}…` : entry.note}"
                              </p>
                            )}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {!hasAnyEntries && (
          <p className="text-xs text-center px-4 py-2" style={{ color: 'var(--text-muted)', opacity: 0.6 }}>
            Your day does not need a named workout to count.
          </p>
        )}
      </div>
    </div>
  )
}
