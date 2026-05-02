import { useLogEntries } from '../db/hooks'
import { ROUTINES } from '../data/routines'
import { parseKey, toDateKey } from '../lib/dates'
import { format } from 'date-fns'
import type { EnergyLevel, LogEntry } from '../types'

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

function formatDateHeader(dateKey: string): string {
  const date = parseKey(dateKey)
  const todayKey = toDateKey(new Date())
  if (dateKey === todayKey) return 'Today'
  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 1)
  if (dateKey === toDateKey(yesterday)) return 'Yesterday'
  return format(date, 'EEEE, MMMM d')
}

export function Log() {
  const entries = useLogEntries()

  // Group entries by date using reduce
  const grouped = entries.reduce<Record<string, LogEntry[]>>((acc, entry) => {
    if (!acc[entry.date]) acc[entry.date] = []
    acc[entry.date].push(entry)
    return acc
  }, {})

  // Get sorted date keys (most recent first)
  const dateKeys = Object.keys(grouped).sort((a, b) => b.localeCompare(a))

  return (
    <div className="min-h-full px-4 pt-8 pb-4">
      <div className="mb-6">
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>History</p>
        <h1 className="text-3xl font-medium mt-1" style={{ fontFamily: 'Cormorant, Georgia, serif', color: 'var(--text)' }}>
          Log
        </h1>
      </div>

      {entries.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-base" style={{ color: 'var(--text-muted)' }}>
            Nothing logged yet.
          </p>
          <p className="text-sm mt-2" style={{ color: 'var(--text-muted)', opacity: 0.6 }}>
            Your first session will show up here.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-5">
          {dateKeys.map(dateKey => (
            <div key={dateKey}>
              <p
                className="text-xs font-medium uppercase tracking-wide mb-2 px-1"
                style={{ color: 'var(--text-muted)', opacity: 0.7 }}
              >
                {formatDateHeader(dateKey)}
              </p>
              <div className="flex flex-col gap-2">
                {grouped[dateKey].map(entry => {
                  const routine = ROUTINES[entry.routineId]
                  return (
                    <div
                      key={entry.id}
                      className="flex items-start gap-4 px-4 py-3 rounded-xl"
                      style={{ background: 'var(--surface)' }}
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
                            "{entry.note.length > 60 ? entry.note.slice(0, 60) + '…' : entry.note}"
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
      )}
    </div>
  )
}
