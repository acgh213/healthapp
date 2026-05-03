# Healthapp action-first migration status — 2026-05-03

## Summary

The app now has its first real action-first vertical slice, not just scaffolding.

Phase 1 schema/persistence work is present, and the next two UI-centered passes are now landed:
- `Log` is now action-first with fast quick-log behavior.
- `Progress` now reflects logged life and XP, not only named routine completion.

This keeps the old routine system available during migration while moving the product center of gravity toward **counting reality instead of auditing compliance**.

---

## What is now landed

### Phase 1 — schema and persistence scaffolding
Core action-first infrastructure exists in `app/`:
- new domain types for quests, action logs, XP events, guidance, and resilient streak state
- Dexie schema v3 tables for:
  - `actionLog`
  - `xpEvents`
  - `questDefinitions`
  - `guidanceSuggestions`
- action-first hooks/helpers in `app/src/db/hooks.ts`
- starter quest seeding support
- test setup using `vitest` + `fake-indexeddb`

This work remains migration-safe and does not remove the legacy routine flow.

### Phase 2 — Log screen migration
`app/src/screens/Log.tsx` now behaves like the actual center of gravity.

What changed:
- starter quest definitions are seeded on app startup in `app/src/App.tsx`
- quick-log buttons added for:
  - meds
  - water
  - dog out
  - stretch 5 min
  - intentional rest
- logging a quick action immediately creates an `actionLog` entry and awards XP
- toast feedback confirms the action and XP awarded
- new action entries are surfaced prominently
- legacy routine history is still visible in its own section during migration
- quick-log failure now shows a toast instead of failing silently
- visible on-screen feeds are bounded to recent entries to keep the screen lightweight

### Follow-on pass — Progress screen migration
`app/src/screens/Progress.tsx` now reads from action-first data as well as legacy logs.

What changed:
- Progress now uses `actionLog`, `xpEvents`, and legacy log entries together
- added live `useXpEvents()` hook in `app/src/db/hooks.ts`
- progress now shows:
  - days with contact this week
  - XP this week
  - this month
  - streak
  - all-time XP
- weekly recap now reflects actual logged actions when available
- migration-safe fallback still handles legacy routine-only history
- copy now explicitly reinforces the intended product truth:
  - rest counted
  - tiny versions counted
  - coming back counted

---

## Files changed

### App / data layer
- `app/src/App.tsx`
- `app/src/types.ts`
- `app/src/db/schema.ts`
- `app/src/db/hooks.ts`

### UI
- `app/src/screens/Log.tsx`
- `app/src/screens/Progress.tsx`
- `app/src/lib/streak.ts`

### Tests
- `app/src/db/hooks.test.ts`
- `app/src/lib/streak.test.ts`
- `app/src/screens/Log.test.tsx`
- `app/src/screens/Progress.test.tsx`

### Tooling
- `app/package.json`
- `app/pnpm-lock.yaml`

### Docs
- `docs/health-quest-redesign-implementation-plan.md`
- `docs/phase-1-action-first-scaffolding-status-2026-05-02.md`
- `docs/action-first-migration-status-2026-05-03.md`

---

## Verification
- `pnpm test` ✅
- `pnpm build` ✅

---

## Product read
The app is still mid-migration, but it now passes the basic truth test much more honestly:

> If Cassie takes the dog out, drinks water, takes meds, stretches for five minutes, and does not complete a named workout, the app should still make that day feel counted.

That is now substantially true in both `Log` and `Progress`.

It is **not yet fully true across the whole app**, because some remaining screens still inherit routine-first assumptions.

---

## Recommended next slice

### Phase 3 — Today screen / guidance migration
Next work should usually focus on the daily entry screen, not more schema churn.

Suggested scope:
1. Make `Today` prioritize **log what I did** and **choose next quest**.
2. Surface XP/streak/return state near the main action.
3. Demote schedule obedience into optional guidance.
4. Add soft next-step suggestions instead of assigning moral weight to routine completion.
5. Keep legacy routines accessible as source material, not as the app’s emotional sovereign.

If that lands well, the next follow-up would be a dedicated Guidance/Quests pass.
