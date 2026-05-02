import { useRef, useState } from 'react'
import { db } from '../db/schema'
import { getTimerPresets, saveTimerPresets } from '../lib/timerPresets'
import type { RoutineId } from '../types'

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const ROUTINE_OPTIONS: { id: RoutineId; label: string }[] = [
  { id: 'day-a', label: 'Day A' },
  { id: 'day-b', label: 'Day B' },
  { id: 'day-c', label: 'Day C' },
  { id: 'walk-stretch', label: 'Walk & Stretch' },
  { id: 'daily-min', label: 'Daily Minimum' },
  { id: 'rest', label: 'Rest' },
]
const DEFAULT_SCHEDULE: Record<number, RoutineId> = {
  0: 'rest',
  1: 'day-a',
  2: 'walk-stretch',
  3: 'day-b',
  4: 'walk-stretch',
  5: 'day-c',
  6: 'rest',
}

export function Settings() {
  const [name, setName] = useState(() => localStorage.getItem('displayName') ?? '')
  const [showStreaks, setShowStreaks] = useState(
    () => localStorage.getItem('showStreaks') !== 'false'
  )
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Timer presets
  const [presets, setPresets] = useState(() => getTimerPresets())
  const [newPresetSecs, setNewPresetSecs] = useState('')
  const [addingPreset, setAddingPreset] = useState(false)

  // Weekly schedule
  const [schedule, setSchedule] = useState<Record<number, RoutineId>>(() => {
    try {
      return JSON.parse(localStorage.getItem('scheduleOverride') ?? '{}')
    } catch {
      return {}
    }
  })

  // Reset all data confirm
  const [resetConfirm, setResetConfirm] = useState(false)

  const handleExport = async () => {
    const checkins = await db.checkins.toArray()
    const log = await db.log.toArray()
    const data = { version: 1, exportedAt: new Date().toISOString(), checkins, log }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `goddess-routine-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const text = await file.text()
      const data = JSON.parse(text)
      if (!Array.isArray(data.checkins) || !Array.isArray(data.log)) {
        throw new Error('Invalid format')
      }
      await db.transaction('rw', db.checkins, db.log, async () => {
        await db.checkins.bulkPut(data.checkins)
        await db.log.bulkPut(data.log)
      })
      alert('Import complete.')
    } catch {
      alert('Import failed — check the file format.')
    } finally {
      e.target.value = ''
    }
  }

  const saveName = () => {
    localStorage.setItem('displayName', name.trim())
  }

  const handleStreakToggle = () => {
    const next = !showStreaks
    setShowStreaks(next)
    localStorage.setItem('showStreaks', next ? 'true' : 'false')
  }

  const removePreset = (id: string) => {
    const updated = presets.filter(p => p.id !== id)
    setPresets(updated)
    saveTimerPresets(updated)
  }

  const addPreset = () => {
    const secs = parseInt(newPresetSecs)
    if (!secs || secs < 5 || secs > 3600) return
    const mins = Math.floor(secs / 60)
    const rem = secs % 60
    const label = rem === 0 ? `${mins} min` : `${mins}:${String(rem).padStart(2, '0')}`
    const updated = [...presets, { id: crypto.randomUUID(), label, seconds: secs }]
    setPresets(updated)
    saveTimerPresets(updated)
    setNewPresetSecs('')
    setAddingPreset(false)
  }

  const updateDay = (day: number, routineId: RoutineId) => {
    const updated = { ...schedule, [day]: routineId }
    setSchedule(updated)
    localStorage.setItem('scheduleOverride', JSON.stringify(updated))
  }

  const resetSchedule = () => {
    setSchedule({})
    localStorage.removeItem('scheduleOverride')
  }

  const handleResetAll = async () => {
    if (!resetConfirm) {
      setResetConfirm(true)
      setTimeout(() => setResetConfirm(false), 4000)
      return
    }
    await db.checkins.clear()
    await db.log.clear()
    await db.customRoutines.clear()
    localStorage.clear()
    location.reload()
  }

  return (
    <div className="min-h-full px-4 pt-8 pb-4">
      <div className="mb-6">
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Preferences</p>
        <h1
          className="text-3xl font-medium mt-1"
          style={{ fontFamily: 'Cormorant, Georgia, serif', color: 'var(--text)' }}
        >
          Settings
        </h1>
      </div>

      <div className="flex flex-col gap-4">
        {/* Display name */}
        <div className="rounded-2xl p-5" style={{ background: 'var(--surface)' }}>
          <label className="block text-sm font-medium mb-3" style={{ color: 'var(--text)' }}>
            Your name
          </label>
          <input
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            onBlur={saveName}
            placeholder="Optional — used in greetings"
            className="w-full rounded-xl px-4 py-3 text-sm outline-none"
            style={{
              background: 'rgba(240, 231, 237, 0.06)',
              color: 'var(--text)',
              border: '1px solid rgba(200, 168, 216, 0.15)',
            }}
          />
        </div>

        {/* Show streaks toggle */}
        <div className="rounded-2xl p-5" style={{ background: 'var(--surface)' }}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium" style={{ color: 'var(--text)' }}>Show streaks</p>
              <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                Display streak tile on the Progress screen
              </p>
            </div>
            <button
              onClick={handleStreakToggle}
              role="switch"
              aria-checked={showStreaks}
              className="relative flex-shrink-0 rounded-full transition-colors"
              style={{
                width: 44,
                height: 24,
                background: showStreaks ? 'var(--accent)' : 'rgba(200, 168, 216, 0.2)',
                border: 'none',
                padding: 0,
              }}
            >
              <span
                className="absolute top-0.5 rounded-full transition-transform"
                style={{
                  width: 20,
                  height: 20,
                  background: 'var(--bg)',
                  transform: showStreaks ? 'translateX(22px)' : 'translateX(2px)',
                }}
              />
            </button>
          </div>
        </div>

        {/* Timer presets */}
        <div className="rounded-2xl p-5" style={{ background: 'var(--surface)' }}>
          <p className="text-sm font-medium mb-3" style={{ color: 'var(--text)' }}>
            Rest timer presets
          </p>
          <div className="flex flex-wrap gap-2 mb-3">
            {presets.map(p => (
              <div
                key={p.id}
                className="flex items-center gap-1 px-3 py-1.5 rounded-full text-sm"
                style={{ background: 'rgba(200,168,216,0.1)', color: 'var(--text)' }}
              >
                <span>{p.label}</span>
                <button
                  onClick={() => removePreset(p.id)}
                  style={{ color: 'var(--text-muted)' }}
                  className="ml-1 text-xs"
                >
                  ×
                </button>
              </div>
            ))}
            {!addingPreset && (
              <button
                onClick={() => setAddingPreset(true)}
                className="px-3 py-1.5 rounded-full text-sm"
                style={{
                  border: '1px dashed rgba(200,168,216,0.3)',
                  color: 'var(--text-muted)',
                }}
              >
                + Add
              </button>
            )}
          </div>
          {addingPreset && (
            <div className="flex gap-2 items-center">
              <input
                type="number"
                value={newPresetSecs}
                onChange={e => setNewPresetSecs(e.target.value)}
                placeholder="seconds (e.g. 45)"
                min="5"
                max="3600"
                className="flex-1 rounded-xl px-3 py-2 text-sm outline-none"
                style={{
                  background: 'rgba(240,231,237,0.06)',
                  color: 'var(--text)',
                  border: '1px solid rgba(200,168,216,0.15)',
                }}
              />
              <button
                onClick={addPreset}
                className="px-4 py-2 rounded-xl text-sm font-medium"
                style={{ background: 'var(--accent)', color: 'var(--bg)' }}
              >
                Add
              </button>
              <button
                onClick={() => setAddingPreset(false)}
                className="px-3 py-2 rounded-xl text-sm"
                style={{
                  color: 'var(--text-muted)',
                  border: '1px solid rgba(200,168,216,0.15)',
                }}
              >
                Cancel
              </button>
            </div>
          )}
        </div>

        {/* Weekly schedule */}
        <div className="rounded-2xl p-5" style={{ background: 'var(--surface)' }}>
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-medium" style={{ color: 'var(--text)' }}>
              Weekly schedule
            </p>
            <button onClick={resetSchedule} className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Reset
            </button>
          </div>
          <div className="flex flex-col gap-2">
            {[1, 2, 3, 4, 5, 6, 0].map(day => (
              <div key={day} className="flex items-center justify-between">
                <span className="text-sm w-8" style={{ color: 'var(--text-muted)' }}>
                  {DAY_NAMES[day]}
                </span>
                <select
                  value={schedule[day] ?? DEFAULT_SCHEDULE[day]}
                  onChange={e => updateDay(day, e.target.value as RoutineId)}
                  className="flex-1 ml-3 rounded-lg px-3 py-1.5 text-sm outline-none"
                  style={{
                    background: 'rgba(240,231,237,0.06)',
                    color: 'var(--text)',
                    border: '1px solid rgba(200,168,216,0.15)',
                  }}
                >
                  {ROUTINE_OPTIONS.map(r => (
                    <option key={r.id} value={r.id}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        </div>

        {/* Data section */}
        <div className="rounded-2xl p-5" style={{ background: 'var(--surface)' }}>
          <p className="text-sm font-medium mb-1" style={{ color: 'var(--text)' }}>Your data</p>
          <p className="text-sm mb-4" style={{ color: 'var(--text-muted)' }}>
            Everything stays on this device. No account, no server, no tracking.
          </p>
          <div className="flex flex-col gap-2">
            <button
              onClick={handleExport}
              className="w-full py-3 rounded-xl text-sm font-medium"
              style={{
                background: 'transparent',
                color: 'var(--accent)',
                border: '1px solid var(--accent)',
              }}
            >
              Export data
            </button>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full py-3 rounded-xl text-sm font-medium"
              style={{
                background: 'transparent',
                color: 'var(--text-muted)',
                border: '1px solid rgba(200, 168, 216, 0.15)',
              }}
            >
              Import data
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              className="hidden"
              onChange={handleImportFile}
            />
            <button
              onClick={handleResetAll}
              className="w-full py-3 rounded-xl text-sm font-medium mt-2"
              style={{
                background: 'transparent',
                color: resetConfirm ? '#c87070' : 'var(--text-muted)',
                border: `1px solid ${resetConfirm ? 'rgba(200,100,100,0.4)' : 'rgba(200,168,216,0.1)'}`,
              }}
            >
              {resetConfirm ? 'Tap again to delete everything' : 'Reset all data'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
