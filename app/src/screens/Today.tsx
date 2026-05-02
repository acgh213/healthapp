import { useEffect, useState } from 'react'
import { useLocation } from 'wouter'
import { motion, AnimatePresence } from 'framer-motion'

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}
import { EnergySelector } from '../components/EnergySelector'
import { RoutineCard } from '../components/RoutineCard'
import { NoteSheet } from '../components/NoteSheet'
import { useCheckinForDate, upsertCheckin, markDone, updateCheckinNote } from '../db/hooks'
import { todayKey } from '../lib/dates'
import { getScheduledRoutineId, ROUTINE_ORDER } from '../data/schedule'
import { ROUTINES } from '../data/routines'
import type { EnergyLevel, RoutineId } from '../types'
import { formatDisplay } from '../lib/dates'

const ENERGY_COLORS: Record<EnergyLevel, string> = {
  green: 'var(--green)',
  yellow: 'var(--yellow)',
  red: 'var(--red)',
}

const ROUTINE_NAMES: Record<RoutineId, string> = {
  'daily-min': 'Daily Minimum',
  'day-a': 'Day A',
  'day-b': 'Day B',
  'day-c': 'Day C',
  'walk-stretch': 'Walk & Stretch',
  'rest': 'Rest',
}

export function Today() {
  const dateKey = todayKey()
  const checkin = useCheckinForDate(dateKey)
  const [noteOpen, setNoteOpen] = useState(false)
  const [swapOpen, setSwapOpen] = useState(false)
  const [, navigate] = useLocation()
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [showInstallBanner, setShowInstallBanner] = useState(
    () =>
      !window.matchMedia('(display-mode: standalone)').matches &&
      localStorage.getItem('installDismissed') !== 'true'
  )

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault()
      setInstallPrompt(e as BeforeInstallPromptEvent)
    }
    window.addEventListener('beforeinstallprompt', handler)
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  const displayName = localStorage.getItem('displayName') || ''
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  const effectiveRoutineId = checkin?.routineId ?? getScheduledRoutineId(new Date())
  const effectiveEnergy = checkin?.energyLevel ?? null
  const routine = ROUTINES[effectiveRoutineId]

  const handleEnergySelect = async (level: EnergyLevel) => {
    await upsertCheckin({
      date: dateKey,
      energyLevel: level,
      routineId: effectiveRoutineId,
      completed: checkin?.completed ?? false,
      note: checkin?.note,
      completedAt: checkin?.completedAt,
      updatedAt: Date.now(),
    })
  }

  const handleMarkDone = async () => {
    if (!effectiveEnergy || checkin?.completed) return
    await markDone(dateKey, effectiveEnergy, effectiveRoutineId, checkin?.note)
  }

  const handleSwapRoutine = async (routineId: RoutineId) => {
    await upsertCheckin({
      date: dateKey,
      energyLevel: effectiveEnergy ?? 'green',
      routineId,
      completed: checkin?.completed ?? false,
      note: checkin?.note,
      completedAt: checkin?.completedAt,
      updatedAt: Date.now(),
    })
    setSwapOpen(false)
  }

  const handleSaveNote = async (note: string) => {
    if (checkin) {
      await updateCheckinNote(dateKey, note)
    } else {
      await upsertCheckin({
        date: dateKey,
        energyLevel: effectiveEnergy ?? 'green',
        routineId: effectiveRoutineId,
        completed: false,
        note,
        updatedAt: Date.now(),
      })
    }
  }

  return (
    <div className="min-h-full px-4 pt-8 pb-4">
      {/* Header */}
      <div className="mb-6">
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
          {formatDisplay(new Date())}
        </p>
        <h1 className="display text-3xl font-medium mt-1" style={{ fontFamily: 'Cormorant, Georgia, serif', color: 'var(--text)' }}>
          {displayName ? `${greeting}, ${displayName}` : greeting}
        </h1>
      </div>

      {/* Energy prompt — shown when no energy selected yet */}
      <AnimatePresence mode="wait">
        {!effectiveEnergy ? (
          <motion.div
            key="energy-prompt"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
          >
            <p className="text-xl mb-5" style={{ color: 'var(--text-muted)', fontFamily: 'Cormorant, Georgia, serif' }}>
              What kind of day is it?
            </p>
            <EnergySelector value={null} onChange={handleEnergySelect} />
          </motion.div>
        ) : (
          <motion.div
            key="routine-view"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="flex flex-col gap-4"
          >
            {/* Energy badge */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ background: ENERGY_COLORS[effectiveEnergy] }}
                />
                <span className="text-sm font-medium" style={{ color: ENERGY_COLORS[effectiveEnergy] }}>
                  {effectiveEnergy.charAt(0).toUpperCase() + effectiveEnergy.slice(1)} day
                </span>
              </div>
              <button
                onClick={() => {
                  const levels: EnergyLevel[] = ['green', 'yellow', 'red']
                  const idx = levels.indexOf(effectiveEnergy)
                  handleEnergySelect(levels[(idx + 1) % 3])
                }}
                className="text-xs px-3 py-1.5 rounded-lg"
                style={{ color: 'var(--text-muted)', border: '1px solid rgba(200, 168, 216, 0.15)' }}
              >
                Switch energy
              </button>
            </div>

            {/* Routine card */}
            <RoutineCard routine={routine} energyLevel={effectiveEnergy} mode="today" />

            {/* Completion state */}
            {checkin?.completed ? (
              <div className="text-center py-4">
                <p className="text-base" style={{ color: 'var(--accent)' }}>Done for today.</p>
                {checkin.note && (
                  <p className="text-sm mt-1 italic" style={{ color: 'var(--text-muted)' }}>"{checkin.note}"</p>
                )}
              </div>
            ) : (
              <motion.button
                onClick={handleMarkDone}
                whileTap={{ scale: 0.97 }}
                className="w-full py-4 rounded-2xl text-base font-medium"
                style={{ background: 'var(--accent)', color: 'var(--bg)' }}
              >
                Mark done
              </motion.button>
            )}

            {/* Secondary actions */}
            <div className="flex gap-2">
              <button
                onClick={() => setNoteOpen(true)}
                className="flex-1 py-2.5 rounded-xl text-sm"
                style={{ color: 'var(--text-muted)', border: '1px solid rgba(200, 168, 216, 0.15)' }}
              >
                {checkin?.note ? 'Edit note' : 'Add note'}
              </button>
              <button
                onClick={() => navigate('/routine')}
                className="flex-1 py-2.5 rounded-xl text-sm"
                style={{ color: 'var(--text-muted)', border: '1px solid rgba(200, 168, 216, 0.15)' }}
              >
                Full routine
              </button>
              <button
                onClick={() => setSwapOpen(true)}
                className="flex-1 py-2.5 rounded-xl text-sm"
                style={{ color: 'var(--text-muted)', border: '1px solid rgba(200, 168, 216, 0.15)' }}
              >
                Swap plan
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Install banner */}
      <AnimatePresence>
        {showInstallBanner && installPrompt && (
          <motion.div
            key="install-banner"
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 20, opacity: 0 }}
            className="flex items-center justify-between gap-3 rounded-2xl px-4 py-3 mt-3"
            style={{
              background: 'var(--surface)',
              border: '1px solid rgba(200, 168, 216, 0.15)',
            }}
          >
            <p className="text-sm flex-1" style={{ color: 'var(--text-muted)' }}>
              Add to home screen for the best experience
            </p>
            <button
              onClick={async () => {
                await installPrompt.prompt()
                setShowInstallBanner(false)
              }}
              className="text-sm font-medium flex-shrink-0 px-3 py-1.5 rounded-lg"
              style={{ background: 'var(--accent)', color: 'var(--bg)' }}
            >
              Install
            </button>
            <button
              onClick={() => {
                localStorage.setItem('installDismissed', 'true')
                setShowInstallBanner(false)
              }}
              className="text-sm flex-shrink-0"
              style={{ color: 'var(--text-muted)' }}
              aria-label="Dismiss"
            >
              ×
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Swap routine sheet */}
      <AnimatePresence>
        {swapOpen && (
          <>
            <motion.div
              key="swap-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40"
              style={{ background: 'rgba(26, 21, 32, 0.7)' }}
              onClick={() => setSwapOpen(false)}
            />
            <motion.div
              key="swap-sheet"
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="fixed left-0 right-0 bottom-0 z-50 rounded-t-3xl p-6"
              style={{
                background: 'var(--surface)',
                paddingBottom: 'calc(1.5rem + env(safe-area-inset-bottom))',
              }}
            >
              <div className="w-10 h-1 rounded-full mx-auto mb-5" style={{ background: 'rgba(200, 168, 216, 0.2)' }} />
              <p className="text-base font-medium mb-4" style={{ color: 'var(--text)' }}>Change today's plan</p>
              <div className="flex flex-col gap-2">
                {ROUTINE_ORDER.map(id => (
                  <button
                    key={id}
                    onClick={() => handleSwapRoutine(id)}
                    className="flex items-center justify-between py-3 px-4 rounded-xl text-left"
                    style={{
                      background: id === effectiveRoutineId ? 'rgba(200, 168, 216, 0.1)' : 'transparent',
                      border: `1px solid ${id === effectiveRoutineId ? 'rgba(200, 168, 216, 0.3)' : 'rgba(200, 168, 216, 0.1)'}`,
                      color: 'var(--text)',
                    }}
                  >
                    <span className="text-sm">{ROUTINE_NAMES[id]}</span>
                    {id === effectiveRoutineId && (
                      <span className="text-xs" style={{ color: 'var(--accent)' }}>current</span>
                    )}
                  </button>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <NoteSheet
        open={noteOpen}
        onClose={() => setNoteOpen(false)}
        initialValue={checkin?.note ?? ''}
        onSave={handleSaveNote}
      />
    </div>
  )
}
