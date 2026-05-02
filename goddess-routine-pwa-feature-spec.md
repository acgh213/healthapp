# Goddess Routine PWA Feature Spec

**Goal:** Build a small installable PWA that helps Cassie follow a gentle, adaptable movement routine focused on consistency, embodiment, and hotness trajectory — not weight obsession, punishment, or gym-bro sludge.

**Product shape:** A private little goddess console. Mobile-first, calm, fast, low-friction, installable to home screen, and usable offline.

**Primary user:** Cassie first. Design as a personal tool that could later generalize to others.

---

## 1. Product principles

### Must feel like
- private
- calm
- supportive
- a little pretty
- low-pressure
- easy to open and tap through

### Must not feel like
- calorie tracker
- discipline prison
- masculine gym app
- performance dashboard screaming for compliance
- shame engine

### Core product thesis
A tiny PWA that asks:

**How much energy do you have today?**

Then gives the appropriate version of the routine:
- **Green day** = full routine
- **Yellow day** = medium / shortened routine
- **Red day** = tiny minimum that still counts

---

## 2. Core user stories

### Daily check-in
- As a user, I want to quickly choose Green / Yellow / Red energy so I can get an adapted routine without overthinking.

### Today view
- As a user, I want a single Today screen that tells me what to do right now.

### Routine reference
- As a user, I want to see my Day A / Day B / Day C routines and daily minimum without digging through a long document.

### Completion logging
- As a user, I want to tap that I did the routine so I can track consistency.

### Notes
- As a user, I want to jot a tiny note like "felt cute" or "did short version" without turning this into journaling homework.

### Offline / installable use
- As a user, I want it to work from my phone home screen and still function offline.

---

## 3. MVP feature set

## 3.1 Today screen
Primary landing screen.

### Content
- greeting / title
- current day status: Green, Yellow, or Red
- current workout assignment (Day A / B / C / Walk & Stretch / Rest)
- short explanation of what today means
- compact checklist of exercises for that version
- actions:
  - **Mark done**
  - **Switch energy level**
  - **Add note**
  - **View full routine**

### Behavior
- If no energy selected today, prompt for Green / Yellow / Red first.
- Once selected, show the adapted routine immediately.
- Marking done logs completion with date, workout type, energy level, and optional note.

---

## 3.2 Energy selector
Simple, central interaction.

### Levels
#### Green
- decent energy
- full 20–30 minute version

#### Yellow
- medium energy
- warm-up + 2–3 exercises + one core thing
- about 12–15 minutes

#### Red
- tired / burnt out
- 5 minutes stretch + 5 wall push-ups + 10 glute bridges + optional short walk
- still counts

### UX
- one-tap large cards or segmented selector
- may include tiny vibe descriptions
- should feel kind, not diagnostic

---

## 3.3 Routine screen
Reference library for the plan.

### Sections
- **Daily Minimum**
- **Day A: Upper body + core + posture**
- **Day B: Lower body + glutes + gentle leg work**
- **Day C: Mixed pretty strong day**
- **Walking layer**
- **Stretch / yoga layer**

### Each routine should show
- short purpose line
- warm-up
- main exercises
- optional finisher
- why this day exists
- energy adaptations for Green / Yellow / Red

### Nice-to-have presentation
- collapsible cards / accordion sections
- icons for posture, glutes, walk, stretch, core, etc.

---

## 3.4 Log / history screen
Low-pressure consistency tracking.

### Show
- dates completed
- workout type
- energy level
- optional note preview

### Goal
Provide proof of continuity without turning into performance theater.

### MVP constraints
- simple chronological list is enough
- no need for advanced charts yet

---

## 3.5 Progress screen
Gentle, non-scale progress.

### MVP metrics
- days moved this week
- routines completed this month
- current streak (optional)
- last completed workout

### Important
No weight graph. No calories. No punitive missed-day language.

### Tone
- consistency-oriented
- soft summary
- maybe a line like: "You’ve stayed connected to your body 3 times this week."

---

## 3.6 Add note flow
Tiny optional note after completion.

### Examples
- felt cute
- did short version
- walked 10 min
- low energy but did it
- arms felt good

### Constraints
- optional
- short
- no giant journaling interface

---

## 3.7 PWA requirements
Must behave like a real installable app.

### Required
- manifest.json
- service worker
- installable on phone home screen
- responsive mobile layout
- offline-capable for core functionality

### Offline scope for MVP
- app shell cached
- routine content available offline
- local logging available offline

---

## 4. Data model (MVP)

## User settings
Local-only initially.

Fields:
- theme preference
- optional preferred wording / title
- whether streaks are shown

## Routine definitions
Hardcoded or stored locally in structured JSON.

Entities:
- routine_id
- name
- category
- description
- green_version
- yellow_version
- red_version
- optional tags

## Daily check-in
- date
- energy_level
- assigned_routine
- completed (bool)
- note
- timestamp_completed

## Activity log entry
- id
- date
- routine_id
- energy_level
- note
- completion_time

---

## 5. Screen map

## Screen 1: Today
The core screen.

### Blocks
- top title / date
- energy selector
- today’s routine card
- checklist
- mark done button
- add note button
- view full routine button

## Screen 2: Routine
Library/reference screen.

## Screen 3: Log
Past completions.

## Screen 4: Progress
Gentle stats.

## Screen 5: Settings
Very small:
- theme
- streak visibility
- export data (later)
- reset local data (later)

---

## 6. UX and tone spec

### Voice
- plain
- calm
- lightly encouraging
- not chipper
- not militarized
- not faux-therapist

### Example microcopy
Good:
- What kind of day is it?
- Full version
- Short version
- Tiny version still counts
- Done for today
- Add a note
- Stay connected to your body

Bad:
- Crush your goals
- No excuses
- Burn calories
- Beast mode
- You missed a day
- Push harder

---

## 7. Visual design spec

### General vibe
- soft dark mode or dusky light mode
- elegant, private, slightly femme
- not hyper-pink unless chosen intentionally
- not sterile minimalism
- not pastel baby app

### Visual qualities
- rounded cards
- gentle contrast
- quiet typography
- enough spacing to breathe
- subtle accent color system

### Suggested palette direction
- deep plum / charcoal / navy base
- muted lavender, moss, dusty rose, soft cream accents
- green / yellow / red energy states, but softened rather than traffic-light harsh

### Typography
- clean readable sans for UI
- optionally a slightly more elegant display style for headings

---

## 8. Interaction rules

### Completion should be easy
One tap.
No nagging.

### Missed days should be quiet
No guilt language.
No streak death theatrics.

### Energy level can change
User can switch Green/Yellow/Red during the day.

### Red day is valid
The interface must treat Red days as real participation, not failure.

---

## 9. Technical approach (recommended)

## Frontend
- React + Vite or Next.js app-router if wanted
- but keep it small
- mobile-first responsive UI

## State / storage
- localStorage or IndexedDB for MVP
- local-first is good here
- no backend required initially

## PWA
- manifest
- service worker
- install prompt support
- offline shell caching

## Why local-first for MVP
- private
- simple
- no auth needed
- easier to ship fast
- lower emotional friction for personal use

---

## 10. Nice-to-have features after MVP
Only after the basic app feels good.

### Good later additions
- simple timers for rests or stretches
- audio cue / chime option
- dumbbell mode toggle
- export/import of data
- sync across devices
- custom routine editing
- weekly recap card
- “show me only today’s tiny version” quick mode

### Avoid unless clearly needed
- social features
- calorie tracking
- body measurements
- gamification spam
- notification harassment
- AI features for no reason

---

## 11. Acceptance criteria
MVP is successful if:
- the app installs to phone home screen
- it works offline for core routine reference + logging
- user can select Green / Yellow / Red daily
- user can see an adapted routine for the day
- user can mark it done
- user can review past completions
- the whole thing feels calm and usable, not like a punishment app

---

## 12. Build priorities

### Phase 1: absolute MVP
- Today screen
- energy selector
- hardcoded routine data
- mark done
- local log
- basic PWA install/offline support

### Phase 2: make it nicer
- Progress screen
- better styling
- note flow
- settings

### Phase 3: polish
- animations
- optional timers
- export/import
- better install UX

---

## 13. One-sentence product summary
A small, installable, offline-friendly routine companion that helps you choose the version of movement you can actually do today — Green, Yellow, or Red — and quietly keeps track without turning your body into a management problem.
