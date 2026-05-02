import { useState } from 'react'
import { useLocation } from 'wouter'
import { ROUTINES } from '../data/routines'
import { RoutineCard } from '../components/RoutineCard'
import type { EnergyLevel, RoutineId } from '../types'

const ORDER: RoutineId[] = ['daily-min', 'day-a', 'day-b', 'day-c', 'walk-stretch', 'rest']

export function Routine() {
  const [expanded, setExpanded] = useState<RoutineId | null>(null)
  const [, navigate] = useLocation()

  const toggle = (id: RoutineId) => setExpanded(prev => (prev === id ? null : id))

  return (
    <div className="min-h-full px-4 pt-8 pb-4">
      <div className="mb-6">
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Reference</p>
        <h1
          className="text-3xl font-medium mt-1"
          style={{ fontFamily: 'Cormorant, Georgia, serif', color: 'var(--text)' }}
        >
          Your Routine
        </h1>
      </div>

      <div className="flex flex-col gap-3">
        {ORDER.map(id => {
          const routine = ROUTINES[id]
          const isOpen = expanded === id
          return (
            <div key={id} className="rounded-2xl overflow-hidden" style={{ background: 'var(--surface)' }}>
              <div className="flex items-center">
                <button
                  onClick={() => toggle(id)}
                  className="flex-1 flex items-center justify-between px-5 py-4 text-left"
                >
                  <div>
                    <p className="text-base font-medium" style={{ color: 'var(--text)' }}>
                      {routine.name}
                    </p>
                    <p className="text-sm mt-0.5" style={{ color: 'var(--text-muted)' }}>
                      {routine.purpose}
                    </p>
                  </div>
                  <span
                    className="text-lg flex-shrink-0 ml-3 transition-transform"
                    style={{
                      color: 'var(--text-muted)',
                      transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                      display: 'inline-block',
                    }}
                  >
                    ↓
                  </span>
                </button>

                <button
                  onClick={e => {
                    e.stopPropagation()
                    navigate(`/routine/edit/${id}`)
                  }}
                  className="p-1.5 rounded-lg flex-shrink-0 mr-3"
                  style={{ color: 'var(--text-muted)' }}
                  aria-label="Edit routine"
                >
                  <svg
                    viewBox="0 0 24 24"
                    width="14"
                    height="14"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                  </svg>
                </button>
              </div>

              {isOpen && (
                <div className="px-2 pb-3">
                  <RoutineCard routine={routine} energyLevel={'green' as EnergyLevel} mode="reference" />
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
