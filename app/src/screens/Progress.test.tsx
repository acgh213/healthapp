// @vitest-environment jsdom
import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import { Progress } from './Progress'
import { db } from '../db/schema'
import { logActionEntry, markDone } from '../db/hooks'

describe('Progress screen', () => {
  beforeEach(async () => {
    cleanup()
    localStorage.clear()
    await db.delete()
    await db.open()
  })

  it('surfaces weekly xp and action-first copy', async () => {
    await logActionEntry({
      date: '2026-05-02',
      category: 'meds',
      title: 'Took meds',
      intensity: 'tiny',
    })
    await logActionEntry({
      date: '2026-05-01',
      category: 'rest',
      title: 'Intentional rest',
      intensity: 'recovery',
    })

    render(<Progress />)

    await waitFor(() => {
      expect(screen.queryByText('XP this week')).toBeTruthy()
    })

    expect(screen.queryByText('Rest counted. Tiny versions counted. Coming back counted.')).toBeTruthy()
  })

  it('stays migration-safe when only legacy routine logs exist', async () => {
    await markDone('2026-05-02', 'yellow', 'walk-stretch')

    render(<Progress />)

    await waitFor(() => {
      expect(screen.queryByText('Last logged')).toBeTruthy()
    })

    expect(screen.queryAllByText('Walk & Stretch').length).toBeGreaterThan(0)
  })
})
