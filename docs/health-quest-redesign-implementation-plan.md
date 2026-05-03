# Health Quest Redesign — Implementation Plan

**Repo:** `/home/exedev/healthapp`
**App root:** `/home/exedev/healthapp/app`
**Source brief:** `/home/exedev/Documents/Obsidian Vault/vesper/healthapp-repo-specific-agent-plan-2026-05-02.md`

## Product truth test

> If Cassie takes the dog out, drinks water, takes meds, stretches for five minutes, and does not complete a named workout, the app should still make that day feel counted.

If the implementation fails that test, the redesign has failed regardless of visual polish.

## Baseline status
- `pnpm` enabled via Corepack
- dependencies installed
- `pnpm build` passes in `/home/exedev/healthapp/app`
- repo is clean and ready for implementation

## Architectural diagnosis
Current app is structurally centered on:
- scheduled routine selection
- energy-state gating
- completed-routine logging
- routine-based streak math

This must shift to:
- action logging first
- XP / streak feedback second
- next-quest choice third
- schedules as guidance, not command

## What to preserve
- dark/private/femme visual system
- React/Vite/TS shell
- Dexie local-first persistence
- PWA/offline installability
- app shell and nav pattern
- routine definitions as source material for seed quests

## Execution order
1. Add new action-first domain types while preserving legacy types during migration.
2. Extend Dexie schema with log-first tables and indexes.
3. Add hooks for action logging, quests, and XP.
4. Seed quest definitions from current routines + everyday care actions.
5. Rebuild Log screen around lived actions.
6. Build reusable quick-log UI.
7. Rebuild Today around `Log what I did` and `Set next quest`.
8. Reframe Routine into Quests.
9. Rebuild Progress around XP, continuity, return, and rest-counted semantics.
10. Demote schedule into guidance.
11. Final settings / metadata / naming pass.

## First implementation chunk
Start with:
- `app/src/types.ts`
- `app/src/db/schema.ts`
- `app/src/db/hooks.ts`

Do **not** rewrite the whole app in one pass.
Do **not** delete legacy types/tables until migration-safe replacements exist.

## Review standard
Each implementation chunk should get:
1. spec-compliance review
2. code-quality review
3. build verification

Sequential, not parallel pile-on.
