import { useState, useEffect } from 'react'
import { useLocation } from 'wouter'
import { useRoutine, saveCustomRoutine, resetRoutineToDefault } from '../db/hooks'
import { getTimerPresets } from '../lib/timerPresets'
import type { CustomExercise, CustomRoutine, EnergyLevel, Routine, RoutineId } from '../types'

function toCustomRoutine(r: Routine | CustomRoutine): CustomRoutine {
  const withId = (ex: Exercise | CustomExercise): CustomExercise => ({
    ...ex,
    id: 'id' in ex && ex.id ? ex.id : crypto.randomUUID(),
  })
  return {
    id: r.id,
    name: r.name,
    purpose: r.purpose,
    why: r.why,
    warmup: r.warmup.map(withId),
    main: {
      green: r.main.green.map(withId),
      yellow: r.main.yellow.map(withId),
      red: r.main.red.map(withId),
    },
    finisher: r.finisher?.map(withId) ?? [],
    updatedAt: Date.now(),
  }
}

// We need Exercise type for the toCustomRoutine helper
interface Exercise {
  name: string
  prescription: string
  notes?: string
  restSeconds?: number
}

type Section = 'warmup' | EnergyLevel | 'finisher'

const SECTION_LABELS: { id: Section; label: string }[] = [
  { id: 'warmup', label: 'Warm-up' },
  { id: 'green', label: 'Green' },
  { id: 'yellow', label: 'Yellow' },
  { id: 'red', label: 'Red' },
  { id: 'finisher', label: 'Finisher' },
]

export function EditRoutine() {
  const [location, navigate] = useLocation()
  const id = location.split('/')[3] as RoutineId

  const baseRoutine = useRoutine(id)
  const [working, setWorking] = useState<CustomRoutine | null>(null)
  const [activeSection, setActiveSection] = useState<Section>('green')
  const [resetConfirm, setResetConfirm] = useState(false)
  const [dragIdx, setDragIdx] = useState<number | null>(null)
  const [dragStartY, setDragStartY] = useState(0)

  useEffect(() => {
    if (!working && baseRoutine) {
      setWorking(toCustomRoutine(baseRoutine))
    }
  }, [baseRoutine, working])

  const presets = getTimerPresets()

  function getSection(): CustomExercise[] {
    if (!working) return []
    if (activeSection === 'warmup') return working.warmup
    if (activeSection === 'finisher') return working.finisher ?? []
    return working.main[activeSection as EnergyLevel]
  }

  function setSection(exercises: CustomExercise[]) {
    if (!working) return
    if (activeSection === 'warmup') {
      setWorking({ ...working, warmup: exercises })
    } else if (activeSection === 'finisher') {
      setWorking({ ...working, finisher: exercises })
    } else {
      setWorking({ ...working, main: { ...working.main, [activeSection]: exercises } })
    }
  }

  const addExercise = () => {
    setSection([
      ...getSection(),
      {
        id: crypto.randomUUID(),
        name: '',
        prescription: '',
      },
    ])
  }

  const updateExercise = (
    exId: string,
    field: keyof CustomExercise,
    value: string | number | undefined
  ) => {
    setSection(getSection().map(ex => (ex.id === exId ? { ...ex, [field]: value } : ex)))
  }

  const deleteExercise = (exId: string) => {
    setSection(getSection().filter(ex => ex.id !== exId))
  }

  const handleSave = async () => {
    if (!working) return
    await saveCustomRoutine(working)
    navigate('/routine')
  }

  const handleReset = async () => {
    if (!resetConfirm) {
      setResetConfirm(true)
      return
    }
    await resetRoutineToDefault(id as RoutineId)
    navigate('/routine')
  }

  // Drag reorder
  const handleDragPointerDown = (e: React.PointerEvent, idx: number) => {
    setDragIdx(idx)
    setDragStartY(e.clientY)
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
  }

  const handleDragPointerMove = (e: React.PointerEvent, idx: number) => {
    if (dragIdx === null || dragIdx !== idx) return
    const delta = e.clientY - dragStartY
    const exercises = getSection()
    if (Math.abs(delta) > 40) {
      const newIdx = delta > 0 ? Math.min(idx + 1, exercises.length - 1) : Math.max(idx - 1, 0)
      if (newIdx !== idx) {
        const reordered = [...exercises]
        const [moved] = reordered.splice(idx, 1)
        reordered.splice(newIdx, 0, moved)
        setSection(reordered)
        setDragIdx(newIdx)
        setDragStartY(e.clientY)
      }
    }
  }

  const handleDragPointerUp = () => {
    setDragIdx(null)
  }

  if (!working) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ color: 'var(--text-muted)' }}>
        Loading...
      </div>
    )
  }

  const exercises = getSection()

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--bg)' }}>
      {/* Header */}
      <div
        className="flex items-center gap-3 px-4 pt-8 pb-4 sticky top-0 z-10"
        style={{ background: 'var(--bg)', borderBottom: '1px solid rgba(200,168,216,0.1)' }}
      >
        <button
          onClick={() => navigate('/routine')}
          className="flex-shrink-0 p-2 rounded-lg"
          style={{ color: 'var(--text-muted)' }}
          aria-label="Back"
        >
          ←
        </button>
        <input
          className="flex-1 text-lg font-semibold bg-transparent outline-none"
          style={{ color: 'var(--text)', fontFamily: 'Cormorant, Georgia, serif' }}
          value={working.name}
          onChange={e => setWorking({ ...working, name: e.target.value })}
          placeholder="Routine name"
        />
      </div>

      {/* Section tabs */}
      <div className="flex gap-1.5 px-4 pt-4 pb-2 overflow-x-auto">
        {SECTION_LABELS.map(({ id: sId, label }) => (
          <button
            key={sId}
            onClick={() => setActiveSection(sId)}
            className="flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors"
            style={{
              background:
                activeSection === sId
                  ? 'rgba(200,168,216,0.2)'
                  : 'transparent',
              color:
                activeSection === sId ? 'var(--accent)' : 'var(--text-muted)',
              border: `1px solid ${
                activeSection === sId
                  ? 'rgba(200,168,216,0.3)'
                  : 'rgba(200,168,216,0.1)'
              }`,
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Exercise list */}
      <div className="flex-1 px-4 py-2 flex flex-col gap-3">
        {exercises.map((ex, idx) => (
          <div
            key={ex.id}
            className="rounded-2xl p-4 flex flex-col gap-2"
            style={{
              background: 'rgba(200,168,216,0.04)',
              border: '1px solid rgba(200,168,216,0.1)',
              opacity: dragIdx === idx ? 0.7 : 1,
            }}
          >
            <div className="flex items-start gap-2">
              {/* Drag handle */}
              <span
                className="text-base flex-shrink-0 mt-1 cursor-grab select-none"
                style={{ color: 'var(--text-muted)', touchAction: 'none' }}
                onPointerDown={e => handleDragPointerDown(e, idx)}
                onPointerMove={e => handleDragPointerMove(e, idx)}
                onPointerUp={handleDragPointerUp}
              >
                ⋮
              </span>
              <input
                className="flex-1 rounded-xl px-3 py-2 text-sm outline-none"
                style={{
                  background: 'rgba(240,231,237,0.06)',
                  color: 'var(--text)',
                  border: '1px solid rgba(200,168,216,0.15)',
                }}
                value={ex.name}
                onChange={e => updateExercise(ex.id, 'name', e.target.value)}
                placeholder="Exercise name"
              />
              <button
                onClick={() => deleteExercise(ex.id)}
                className="flex-shrink-0 p-1.5 rounded-lg text-sm"
                style={{ color: 'var(--text-muted)' }}
                aria-label="Delete exercise"
              >
                ×
              </button>
            </div>

            <input
              className="w-full rounded-xl px-3 py-2 text-sm outline-none"
              style={{
                background: 'rgba(240,231,237,0.06)',
                color: 'var(--text)',
                border: '1px solid rgba(200,168,216,0.15)',
              }}
              value={ex.prescription}
              onChange={e => updateExercise(ex.id, 'prescription', e.target.value)}
              placeholder="Prescription (e.g. 3×12, 30 sec)"
            />

            <input
              className="w-full rounded-xl px-3 py-2 text-sm outline-none"
              style={{
                background: 'rgba(240,231,237,0.06)',
                color: 'var(--text)',
                border: '1px solid rgba(200,168,216,0.15)',
              }}
              value={ex.notes ?? ''}
              onChange={e =>
                updateExercise(ex.id, 'notes', e.target.value || undefined)
              }
              placeholder="Notes (optional)"
            />

            <div className="flex items-center gap-2">
              <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Rest:
              </span>
              <select
                value={ex.restSeconds ?? ''}
                onChange={e =>
                  updateExercise(
                    ex.id,
                    'restSeconds',
                    e.target.value ? Number(e.target.value) : undefined
                  )
                }
                className="flex-1 rounded-lg px-3 py-1.5 text-sm outline-none"
                style={{
                  background: 'rgba(240,231,237,0.06)',
                  color: 'var(--text)',
                  border: '1px solid rgba(200,168,216,0.15)',
                }}
              >
                <option value="">No timer</option>
                {presets.map(p => (
                  <option key={p.id} value={p.seconds}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        ))}

        {/* Add exercise */}
        <button
          onClick={addExercise}
          className="w-full py-3 rounded-2xl text-sm"
          style={{
            color: 'var(--text-muted)',
            border: '1px dashed rgba(200,168,216,0.25)',
            background: 'transparent',
          }}
        >
          + Add exercise
        </button>
      </div>

      {/* Save / Reset */}
      <div className="px-4 pb-8 pt-4 flex flex-col gap-2">
        <button
          onClick={handleSave}
          className="w-full py-3 rounded-xl text-sm font-medium"
          style={{ background: 'var(--accent)', color: 'var(--bg)' }}
        >
          Save
        </button>
        <button
          onClick={handleReset}
          className="w-full py-2 text-xs"
          style={{ color: resetConfirm ? '#c87070' : 'var(--text-muted)', background: 'transparent', border: 'none' }}
        >
          {resetConfirm ? 'Tap again to reset to default' : 'Reset to default'}
        </button>
      </div>
    </div>
  )
}
