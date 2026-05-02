import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

interface Props {
  open: boolean
  onClose: () => void
  initialValue?: string
  onSave: (note: string) => void
}

export function NoteSheet({ open, onClose, initialValue = '', onSave }: Props) {
  const [value, setValue] = useState(initialValue)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const MAX = 140

  useEffect(() => {
    if (open) {
      setValue(initialValue)
      setTimeout(() => textareaRef.current?.focus(), 100)
    }
  }, [open, initialValue])

  const handleSave = () => {
    onSave(value.trim())
    onClose()
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40"
            style={{ background: 'rgba(26, 21, 32, 0.7)' }}
            onClick={onClose}
          />
          <motion.div
            key="sheet"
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
            <p className="text-base font-medium mb-3" style={{ color: 'var(--text)' }}>
              Add a note
            </p>
            <textarea
              ref={textareaRef}
              value={value}
              onChange={e => setValue(e.target.value.slice(0, MAX))}
              placeholder="felt cute, did short version, walked 10 min..."
              rows={3}
              className="w-full resize-none rounded-xl p-3 text-sm outline-none"
              style={{
                background: 'rgba(240, 231, 237, 0.06)',
                color: 'var(--text)',
                border: '1px solid rgba(200, 168, 216, 0.15)',
              }}
            />
            <div className="flex justify-between items-center mt-2 mb-4">
              <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                {value.length} / {MAX}
              </span>
            </div>
            <div className="flex gap-3">
              <button
                onClick={onClose}
                className="flex-1 py-3 rounded-xl text-sm font-medium"
                style={{ color: 'var(--text-muted)', border: '1px solid rgba(200, 168, 216, 0.15)' }}
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="flex-1 py-3 rounded-xl text-sm font-medium"
                style={{ background: 'var(--accent)', color: 'var(--bg)' }}
              >
                Save
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
