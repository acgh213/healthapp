import { useEffect, useState } from 'react'

interface Props {
  seconds: number
  label?: string
  upNext?: string
  onComplete?: () => void
  autoStart?: boolean
}

export function Timer({ seconds, label, upNext, onComplete, autoStart = false }: Props) {
  const [remaining, setRemaining] = useState(seconds)
  const [running, setRunning] = useState(autoStart)
  const [initial] = useState(seconds)

  useEffect(() => {
    if (!running || remaining <= 0) return
    const id = setInterval(() => {
      setRemaining(prev => {
        if (prev <= 1) {
          setRunning(false)
          setTimeout(() => onComplete?.(), 500)
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(id)
  }, [running, remaining, onComplete])

  const done = remaining === 0
  const timeStr = Math.floor(remaining / 60) + ':' + String(remaining % 60).padStart(2, '0')
  const progress = initial > 0 ? (remaining / initial) * 100 : 0

  const handleToggle = () => {
    if (!running && remaining > 0) setRunning(true)
    else if (running) setRunning(false)
  }

  const handleReset = () => {
    setRunning(false)
    setRemaining(initial)
  }

  return (
    <div
      className="px-3 py-2 rounded-xl flex flex-col"
      style={{
        background: 'rgba(200,168,216,0.08)',
        border: '1px solid rgba(200,168,216,0.12)',
        minWidth: 0,
        flex: 1,
      }}
    >
      <div className="flex items-center gap-3">
        {label && (
          <span className="text-xs flex-shrink-0" style={{ color: 'var(--text-muted)' }}>
            {label}
          </span>
        )}
        <span
          className="text-sm font-medium tabular-nums flex-1 text-center"
          style={{ color: done ? 'var(--accent)' : 'var(--text)' }}
        >
          {done ? 'Done' : timeStr}
        </span>
        <button
          onClick={handleToggle}
          className="text-sm flex-shrink-0"
          style={{ color: 'var(--accent)', lineHeight: 1 }}
          aria-label={running ? 'Pause' : 'Start'}
          disabled={done}
        >
          {running ? '⏸' : '▶'}
        </button>
        <button
          onClick={handleReset}
          className="text-sm flex-shrink-0"
          style={{ color: 'var(--text-muted)', lineHeight: 1 }}
          aria-label="Reset"
        >
          ↺
        </button>
      </div>

      {/* Progress bar */}
      <div
        className="rounded-full mt-1.5 overflow-hidden"
        style={{ height: 3, background: 'rgba(200,168,216,0.15)', width: '100%' }}
      >
        <div
          className="h-full rounded-full"
          style={{
            width: `${progress}%`,
            background: 'var(--accent)',
            transition: running ? 'width 1s linear' : 'none',
          }}
        />
      </div>

      {/* Up next */}
      {upNext && remaining <= 10 && remaining > 0 && (
        <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
          Up next: {upNext}
        </p>
      )}
    </div>
  )
}
