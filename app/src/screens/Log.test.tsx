// @vitest-environment jsdom
import 'fake-indexeddb/auto'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Log } from './Log'
import { db } from '../db/schema'
import { ToastContext } from '../App'
import { markDone, seedQuestDefinitions } from '../db/hooks'

async function resetDb() {
  db.close()
  await db.delete()
  await db.open()
}

describe('Log screen action-first flow', () => {
  beforeEach(async () => {
    await resetDb()
    await seedQuestDefinitions()
  })

  afterEach(async () => {
    cleanup()
    await resetDb()
  })

  it('shows quick-log actions and records a meds entry with xp feedback', async () => {
    const showToast = vi.fn()
    const user = userEvent.setup()

    render(
      <ToastContext.Provider value={{ showToast }}>
        <Log />
      </ToastContext.Provider>
    )

    await user.click(screen.getByRole('button', { name: /take meds/i }))

    await waitFor(async () => {
      const entries = await db.actionLog.toArray()
      expect(entries).toHaveLength(1)
      expect(entries[0].category).toBe('meds')
      expect(entries[0].xpAwarded).toBe(5)
    })

    expect(showToast).toHaveBeenCalledWith(expect.stringContaining('+5 XP'))
  })

  it('keeps legacy routine history visible during migration', async () => {
    await markDone('2026-05-05', 'green', 'walk-stretch', 'Legacy path still exists')

    render(<Log />)

    expect(await screen.findByText(/legacy routine history/i)).toBeTruthy()
    expect(screen.getByText(/walk & stretch/i)).toBeTruthy()
  })
})
