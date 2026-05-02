import { useState } from 'react'
import type { Exercise } from '../types'
import { Timer } from './Timer'
import { getTimerPresets } from '../lib/timerPresets'

interface Props {
  exercises: Exercise[]
  title?: string
  variant?: 'checklist' | 'reference'
}

export function ExerciseList({ exercises, title, variant = 'reference' }: Props) {
  const [checked, setChecked] = useState<Set<number>>(new Set())

  const toggle = (i: number) => {
    setChecked(prev => {
      const next = new Set(prev)
      next.has(i) ? next.delete(i) : next.add(i)
      return next
    })
  }

  if (exercises.length === 0) return null

  return (
    <div className="flex flex-col gap-1">
      {title && (
        <p className="text-xs uppercase tracking-wider mb-2" style={{ color: 'var(--text-muted)' }}>
          {title}
        </p>
      )}
      {exercises.map((ex, i) => {
        const done = checked.has(i)
        return (
          <div key={i}>
            <div
              onClick={variant === 'checklist' ? () => toggle(i) : undefined}
              className={`flex items-start gap-3 py-2 px-1 rounded-lg transition-opacity ${variant === 'checklist' ? 'cursor-pointer active:bg-white/5' : ''}`}
              style={{ opacity: done ? 0.45 : 1 }}
            >
              {variant === 'checklist' && (
                <span
                  className="mt-0.5 w-5 h-5 rounded-full border flex-shrink-0 flex items-center justify-center transition-colors"
                  style={{
                    borderColor: done ? 'var(--accent)' : 'rgba(200, 168, 216, 0.25)',
                    background: done ? 'var(--accent)' : 'transparent',
                  }}
                >
                  {done && (
                    <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                      <path
                        d="M1 4L3.5 6.5L9 1"
                        stroke="#1a1520"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                </span>
              )}
              <div className="flex flex-col min-w-0">
                <span
                  className="text-sm font-medium"
                  style={{ color: 'var(--text)', textDecoration: done ? 'line-through' : 'none' }}
                >
                  {ex.name}
                </span>
                <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  {ex.prescription}
                </span>
                {ex.notes && (
                  <span
                    className="text-xs italic mt-0.5"
                    style={{ color: 'var(--text-muted)', opacity: 0.7 }}
                  >
                    {ex.notes}
                  </span>
                )}
              </div>
            </div>

            {variant === 'checklist' && done && (
              <div style={{ paddingLeft: '28px', paddingTop: '4px' }}>
                <Timer
                  seconds={ex.restSeconds ?? getTimerPresets()[0]?.seconds ?? 60}
                  autoStart
                />
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
