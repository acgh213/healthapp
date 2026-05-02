import { motion } from 'framer-motion'
import type { EnergyLevel } from '../types'

interface Props {
  value: EnergyLevel | null
  onChange: (level: EnergyLevel) => void
}

const LEVELS: Array<{
  id: EnergyLevel
  label: string
  description: string
  color: string
  border: string
}> = [
  {
    id: 'green',
    label: 'Green',
    description: 'Full version — 20 to 30 min',
    color: 'var(--green)',
    border: 'rgba(143, 168, 138, 0.4)',
  },
  {
    id: 'yellow',
    label: 'Yellow',
    description: 'Short version — about 15 min',
    color: 'var(--yellow)',
    border: 'rgba(212, 165, 116, 0.4)',
  },
  {
    id: 'red',
    label: 'Red',
    description: 'Tiny version — still counts',
    color: 'var(--red)',
    border: 'rgba(200, 144, 144, 0.4)',
  },
]

export function EnergySelector({ value, onChange }: Props) {
  return (
    <div className="flex flex-col gap-3">
      {LEVELS.map((level) => {
        const isSelected = value === level.id
        return (
          <motion.button
            key={level.id}
            onClick={() => onChange(level.id)}
            whileTap={{ scale: 0.98 }}
            className="flex items-center gap-4 px-5 py-4 rounded-2xl text-left transition-colors"
            style={{
              background: isSelected ? 'var(--surface)' : 'rgba(38, 29, 46, 0.5)',
              border: `1.5px solid ${isSelected ? level.color : 'rgba(200, 168, 216, 0.1)'}`,
            }}
          >
            <span
              className="w-3 h-3 rounded-full flex-shrink-0"
              style={{ background: level.color }}
            />
            <span className="flex flex-col">
              <span className="text-base font-medium" style={{ color: isSelected ? level.color : 'var(--text)' }}>
                {level.label}
              </span>
              <span className="text-sm" style={{ color: 'var(--text-muted)' }}>
                {level.description}
              </span>
            </span>
          </motion.button>
        )
      })}
    </div>
  )
}
