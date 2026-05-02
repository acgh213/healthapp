import { useState } from 'react'
import type { EnergyLevel, Routine } from '../types'
import { ExerciseList } from './ExerciseList'
import { Timer } from './Timer'
import { getTimerPresets } from '../lib/timerPresets'

interface Props {
  routine: Routine
  energyLevel: EnergyLevel
  mode: 'today' | 'reference'
}

const ENERGY_LABELS: Record<EnergyLevel, string> = {
  green: 'Green',
  yellow: 'Yellow',
  red: 'Red',
}

const ENERGY_COLORS: Record<EnergyLevel, string> = {
  green: 'var(--green)',
  yellow: 'var(--yellow)',
  red: 'var(--red)',
}

export function RoutineCard({ routine, energyLevel, mode }: Props) {
  const [activeTab, setActiveTab] = useState<EnergyLevel>(energyLevel)
  const [activeExerciseIdx, setActiveExerciseIdx] = useState(-1)

  if (mode === 'today') {
    const exercises = routine.main[energyLevel]
    const presets = getTimerPresets()
    const allExercises = [
      ...routine.warmup,
      ...routine.main[energyLevel],
      ...(routine.finisher ?? []),
    ]

    return (
      <div className="rounded-2xl p-5" style={{ background: 'var(--surface)' }}>
        <div className="mb-4">
          <p className="text-xs uppercase tracking-wider mb-1" style={{ color: 'var(--text-muted)' }}>
            Today's routine
          </p>
          <h2 className="text-xl font-semibold" style={{ color: 'var(--text)' }}>
            {routine.name}
          </h2>
          <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
            {routine.purpose}
          </p>
        </div>

        {routine.warmup.length > 0 && (
          <div className="mb-4 pb-4" style={{ borderBottom: '1px solid rgba(200, 168, 216, 0.1)' }}>
            <ExerciseList exercises={routine.warmup} title="Warm-up" variant="checklist" />
          </div>
        )}

        <ExerciseList exercises={exercises} title="Main" variant="checklist" />

        {routine.finisher && routine.finisher.length > 0 && energyLevel === 'green' && (
          <div className="mt-4 pt-4" style={{ borderTop: '1px solid rgba(200, 168, 216, 0.1)' }}>
            <ExerciseList exercises={routine.finisher} title="Finisher" variant="checklist" />
          </div>
        )}

        {routine.why && (
          <p className="text-xs italic mt-4" style={{ color: 'var(--text-muted)', opacity: 0.7 }}>
            {routine.why}
          </p>
        )}

        <div className="mt-4 pt-4" style={{ borderTop: '1px solid rgba(200, 168, 216, 0.1)' }}>
          <p className="text-xs uppercase tracking-wider mb-2" style={{ color: 'var(--text-muted)' }}>
            Rest timer
          </p>
          <div className="flex gap-2 flex-wrap">
            {presets.map((preset) => (
              <Timer
                key={preset.id}
                seconds={preset.seconds}
                label={preset.label}
                upNext={allExercises[activeExerciseIdx + 1]?.name}
                onComplete={() =>
                  setActiveExerciseIdx(prev =>
                    Math.min(prev + 1, allExercises.length - 1)
                  )
                }
              />
            ))}
          </div>
        </div>
      </div>
    )
  }

  // Reference mode
  return (
    <div className="rounded-2xl p-5" style={{ background: 'var(--surface)' }}>
      <div className="mb-4">
        <h3 className="text-lg font-semibold" style={{ color: 'var(--text)' }}>
          {routine.name}
        </h3>
        <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
          {routine.purpose}
        </p>
      </div>

      {routine.warmup.length > 0 && (
        <div className="mb-4 pb-4" style={{ borderBottom: '1px solid rgba(200, 168, 216, 0.1)' }}>
          <ExerciseList exercises={routine.warmup} title="Warm-up" variant="reference" />
        </div>
      )}

      {/* Energy level tabs */}
      <div className="flex gap-2 mb-4">
        {(['green', 'yellow', 'red'] as EnergyLevel[]).map(level => (
          <button
            key={level}
            onClick={() => setActiveTab(level)}
            className="flex-1 py-1.5 rounded-lg text-xs font-medium transition-colors"
            style={{
              background: activeTab === level ? ENERGY_COLORS[level] + '22' : 'transparent',
              color: activeTab === level ? ENERGY_COLORS[level] : 'var(--text-muted)',
              border: `1px solid ${activeTab === level ? ENERGY_COLORS[level] + '44' : 'rgba(200, 168, 216, 0.1)'}`,
            }}
          >
            {ENERGY_LABELS[level]}
          </button>
        ))}
      </div>

      <ExerciseList exercises={routine.main[activeTab]} variant="reference" />

      {routine.finisher && routine.finisher.length > 0 && activeTab === 'green' && (
        <div className="mt-4 pt-4" style={{ borderTop: '1px solid rgba(200, 168, 216, 0.1)' }}>
          <ExerciseList exercises={routine.finisher} title="Finisher" variant="reference" />
        </div>
      )}

      {routine.why && (
        <p
          className="text-xs italic mt-4 pt-4"
          style={{
            borderTop: '1px solid rgba(200, 168, 216, 0.1)',
            color: 'var(--text-muted)',
            opacity: 0.7,
          }}
        >
          {routine.why}
        </p>
      )}
    </div>
  )
}
