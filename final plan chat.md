# Implementation plan

## Stack

**Vite + React + TypeScript**, no Next.js — this is fully client-side and SSR/RSC just adds complexity for a single-user PWA. Tailwind for styling with a custom palette (skip component libraries; the spec's "not sterile minimalism" rules out shadcn defaults). `vite-plugin-pwa` handles manifest, service worker, install prompt, and offline shell via Workbox. **Dexie.js** over raw IndexedDB for the activity log — localStorage is fine for settings but logs want a real DB once you start querying by date range in Phase 2. **Wouter** (1.5kb) for routing, **Framer Motion** sparingly for the "mark done" settle and page transitions, **date-fns** for date math.

## Project structure

```
src/
  data/
    routines.ts          # hardcoded routine definitions from your spec
    schedule.ts          # day-of-week → routine assignment
  db/
    schema.ts            # Dexie tables
    hooks.ts             # useCheckinForDate, useLogEntries
  screens/
    Today.tsx
    Routine.tsx          # library / reference
    Log.tsx
    Progress.tsx
    Settings.tsx
  components/
    EnergySelector.tsx
    ExerciseList.tsx
    RoutineCard.tsx
    NoteSheet.tsx
  lib/dates.ts, streak.ts
  styles/theme.css       # CSS vars for palette
public/icons/            # 192, 512, maskable, apple-touch
manifest.webmanifest
```

## Data model

```ts
type EnergyLevel = 'green' | 'yellow' | 'red';
type RoutineId = 'daily-min' | 'day-a' | 'day-b' | 'day-c' | 'walk-stretch' | 'rest';

interface Exercise {
  name: string;
  prescription: string;        // "2-3 sets of 5-10"
  notes?: string;
  tags?: ('posture'|'glutes'|'core'|'shoulders'|'mobility')[];
}

interface Routine {
  id: RoutineId;
  name: string;
  purpose: string;
  why: string;
  warmup: Exercise[];
  main: { green: Exercise[]; yellow: Exercise[]; red: Exercise[] };
  finisher?: Exercise[];
}

interface Checkin {
  date: string;                // 'YYYY-MM-DD' local
  energyLevel: EnergyLevel;
  routineId: RoutineId;
  completed: boolean;
  note?: string;
  completedAt?: number;
  updatedAt: number;
}

interface LogEntry {
  id: string;
  date: string;
  routineId: RoutineId;
  energyLevel: EnergyLevel;
  note?: string;
  completedAt: number;
}
```

One checkin row per date. Switching energy level updates in place; marking done stamps `completedAt` and writes a `LogEntry`. Settings (theme, showStreaks, custom name) stay in localStorage — they don't need a database.

## "What's today" logic

Default schedule maps day-of-week to routine: Mon=Day A, Wed=Day B, Fri=Day C, Tue/Thu=Walk & Stretch, Sat/Sun=Rest. The energy level adapts the *content* of the assigned routine, not the assignment itself — Red on a Day A still surfaces Day A but renders only the daily-minimum subset, and the log entry records `routineId: 'day-a', energyLevel: 'red'`. Per your spec, Red is participation, not failure.

Allow swapping today's assignment from the Today screen ("swap to Walk & Stretch"). Cheap to build, removes the friction of feeling "off-plan."

## PWA specifics

`vite-plugin-pwa` with `registerType: 'autoUpdate'`. Manifest: `display: 'standalone'`, theme color matching the plum base, `short_name` is what appears on the home screen so keep it tight. Workbox precaches the app shell and JS/CSS bundles; routine data is in the bundle so it's cached for free. All writes go to IndexedDB, which is offline-by-default — no sync logic needed for MVP.

Test on iOS specifically. Safari is the finicky one: it needs `apple-touch-icon` and `apple-mobile-web-app-capable` meta tags, hides the install prompt (you'll want an in-app "Add to Home Screen" hint for iPhone users in Phase 3), and clears IndexedDB after ~7 days of non-use unless the app is installed to home screen — which is one more reason to make the install path obvious.

## Visual implementation

Define palette as CSS variables, consume via Tailwind's `theme.extend.colors` referencing the vars. Lets you ship dark first and add dusky-light later without rewriting components.

```css
:root {
  --bg: #1a1520;
  --surface: #261d2e;
  --text: #f0e7ed;
  --text-muted: #b8a8b8;
  --accent: #c8a8d8;
  --green: #8fa88a;     /* sage, not lime */
  --yellow: #d4a574;    /* warm amber */
  --red:    #c89090;    /* dusty rose, not stop sign */
}
```

Pair Inter (or Geist) for UI with Cormorant or Fraunces for the H1 prompt ("What kind of day is it?"). Self-host or use Bunny Fonts — no Google tracking, fits the "private little console" framing. Variable fonts, subset to Latin.

## Build order

**Phase 1 (MVP, ~2–3 evenings):**
1. Vite scaffold, Tailwind, vite-plugin-pwa wired, icons generated, install on phone and confirm offline shell loads with airplane mode on
2. `routines.ts` populated from your spec doc
3. Dexie schema + `useCheckinForDate` / `useLogEntries` hooks
4. Today screen: energy selector → routine card → checklist → mark done
5. Routine library screen with collapsible cards per day
6. Log screen, simple chronological list
7. Use it for a real week before doing anything else

**Phase 2:**
8. Progress screen with soft metrics ("you stayed connected to your body 3 times this week")
9. Note sheet — bottom sheet, optional, ~140 char cap
10. Settings: theme toggle, streak visibility, swap today's routine
11. Real visual polish pass — type scale, spacing, micro-animations

**Phase 3:**
12. Optional rest/exercise timers
13. Export/import JSON (your data is yours)
14. iOS install hint UX
15. Weekly recap card

## Deployment

Static build, self-host on exe.dev behind Cloudflare like the wedding site. Caddy container pointing at `dist/` is enough. HTTPS is mandatory for service workers and Cloudflare gives you that free. If sync across devices ever matters in Phase 4, the clean path is a tiny Go API accepting signed JSON blobs of your Dexie tables into SQLite — exactly your stack preferences — but MVP is local-first and that's correct.

## Naming

For the manifest `name` / `short_name` and the codebase: something like **Routine**, **Today**, or **Move** keeps the home screen icon clean. Or just **CWP**. Whatever you pick, the spec doc and routine doc keep their existing names — those are the source material, not the product.

## Deployment (revised for exe.dev)

Static SPA, served as a single subdomain off your existing Caddy/Cloudflare setup — `routine.exe.dev` or whatever pattern you're using. The build artifact is just `dist/` from `vite build`, nothing fancy needed on the server side.

**Caddy block:**

```caddyfile
routine.exe.dev {
    root * /srv/routine
    encode zstd gzip
    try_files {path} /index.html
    file_server

    # Service worker must never be cached
    @sw path /sw.js /registerSW.js
    header @sw Cache-Control "no-cache, no-store, must-revalidate"

    # Hashed assets cache forever
    @assets path /assets/*
    header @assets Cache-Control "public, max-age=31536000, immutable"

    # Manifest + icons short cache
    @manifest path /manifest.webmanifest /icons/*
    header @manifest Cache-Control "public, max-age=3600"
}
```

The `try_files {path} /index.html` is what makes client-side routing work. The cache headers matter more than they look — if `sw.js` gets cached at the edge, you'll ship updates that nobody receives. Cloudflare can also cache aggressively, so set a Page Rule or Cache Rule to bypass cache for `sw.js` specifically.

**Build/deploy:** Gitea Actions on push to main runs `pnpm build` and rsyncs `dist/` to `/srv/routine` on the server. Or simpler for v1: build locally, `rsync -avz --delete dist/ exe.dev:/srv/routine/`. Make a one-line shell alias and you're done. No Docker needed for a static site — just files on disk behind Caddy.

**HTTPS:** Cloudflare in front handles the cert at the edge; Caddy can either serve HTTP locally if you trust your network or do its own ACME if you want end-to-end. Either way service workers will work since the browser only sees HTTPS.

## What exe.dev makes easy later

Since you control the infra, the Phase 3+ sync story gets concrete instead of hypothetical. When/if it matters, add a Go service alongside:

- `routine-api` container, SQLite in a mounted volume, exposed at `routine.exe.dev/api/*` via Caddy reverse_proxy
- Auth: simplest path is a single bearer token in localStorage you copy from Tailscale-only access on first setup, or a magic-link flow if you want to be fancy
- Endpoints: `POST /api/checkins`, `POST /api/log`, `GET /api/sync?since=<timestamp>` returning a delta blob
- Client side: Dexie stays the source of truth, a background sync queue pushes new entries when online, pulls on app load

That's the same shape as your wedding site stack — Go API + SQLite + R2 if you ever wanted backups elsewhere. But it's a Phase 3 concern, not a Phase 1 dependency.

## One thing to flag

Safari on iOS evicts IndexedDB after ~7 days of non-use unless the PWA is installed to home screen. If you're shipping this only to yourself and you'll install it day one, fine. If you ever generalize it, the sync backend stops being optional — it's the durable backup. Worth knowing now so the data model stays sync-friendly (the `updatedAt` field I had in `Checkin` is exactly the hook for this; keep it on `LogEntry` too).

Ha, fair — that simplifies a few things.

## What changes

**Drop the iOS workarounds entirely.** No `apple-touch-icon`, no `apple-mobile-web-app-capable` meta tags, no in-app "Add to Home Screen" hint, no worrying about the 7-day IndexedDB eviction. Firefox Android persists IndexedDB indefinitely once the app is installed (and even unprompted, it's much more generous than Safari).

**Install UX is straightforward.** Firefox Android shows a native install prompt via the `beforeinstallprompt` event handling that vite-plugin-pwa wires up. You can also just use Firefox's "Install" option in the menu. No special code needed beyond a valid manifest with the right fields (`name`, `short_name`, `start_url`, `display: standalone`, `icons` with 192 and 512).

**Standards-based meta tags only.** Just `theme-color` and the manifest link. The HTML head gets boring, which is the goal.

**Service worker behavior is predictable.** Firefox's SW implementation is solid and doesn't have the weird Safari quirks (no skipped fetch events on first load, no aggressive throttling). `registerType: 'autoUpdate'` will Just Work.

## One Firefox-specific thing worth knowing

Firefox Android doesn't have the `display: 'standalone'` "no browser chrome" experience quite as cleanly as Chrome — it shows a thin status indicator. If that bugs you, `display: 'fullscreen'` is an option but you lose the system back gesture affordance. `standalone` is still the right default.

Also: Firefox Android's `navigator.storage.persist()` will return `true` automatically for installed PWAs, so you don't need to prompt for storage permission. Worth calling `navigator.storage.persist()` once on first load anyway as a belt-and-suspenders move — costs nothing.

## Net effect

Phase 1 gets a little shorter. The "test on iOS specifically" step from the original plan disappears. Manifest stays minimal. Everything else holds.

