import type { TimerPreset } from '../types'

const DEFAULT_PRESETS: TimerPreset[] = [
  { id: 'p1', label: '1 min', seconds: 60 },
  { id: 'p2', label: '1:30', seconds: 90 },
  { id: 'p3', label: '2 min', seconds: 120 },
]

const KEY = 'timerPresets'

export function getTimerPresets(): TimerPreset[] {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return JSON.parse(raw) as TimerPreset[]
  } catch {
    // ignore
  }
  return DEFAULT_PRESETS
}

export function saveTimerPresets(presets: TimerPreset[]): void {
  localStorage.setItem(KEY, JSON.stringify(presets))
}
