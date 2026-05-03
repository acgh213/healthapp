import { createContext, useContext, useEffect, useState } from 'react'
import { useLocation } from 'wouter'
import { Today } from './screens/Today'
import { Routine } from './screens/Routine'
import { Log } from './screens/Log'
import { Progress } from './screens/Progress'
import { Settings } from './screens/Settings'
import { EditRoutine } from './screens/EditRoutine'
import { seedQuestDefinitions } from './db/hooks'

// Toast context — screens call showToast(msg) to surface brief messages
interface ToastCtx {
  showToast: (msg: string) => void
}
export const ToastContext = createContext<ToastCtx>({ showToast: () => {} })
export function useToast() { return useContext(ToastContext) }

const SVG_PROPS = {
  viewBox: '0 0 24 24',
  width: 20,
  height: 20,
  fill: 'none' as const,
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
}

function TodayIcon() {
  return <svg {...SVG_PROPS}><circle cx="12" cy="12" r="4" /></svg>
}

function RoutineIcon() {
  return (
    <svg {...SVG_PROPS}>
      <rect x="3" y="3" width="18" height="18" rx="3" />
      <line x1="7" y1="8" x2="17" y2="8" />
      <line x1="7" y1="12" x2="17" y2="12" />
      <line x1="7" y1="16" x2="13" y2="16" />
    </svg>
  )
}

function LogIcon() {
  return (
    <svg {...SVG_PROPS}>
      <rect x="5" y="2" width="14" height="20" rx="2" />
      <line x1="9" y1="7" x2="15" y2="7" />
      <line x1="9" y1="11" x2="15" y2="11" />
      <line x1="9" y1="15" x2="11" y2="15" />
    </svg>
  )
}

function ProgressIcon() {
  return <svg {...SVG_PROPS}><polyline points="3,17 9,11 13,15 21,7" /></svg>
}

function SettingsIcon() {
  return (
    <svg {...SVG_PROPS}>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  )
}

const NAV_ITEMS = [
  { path: '/', label: 'Today', Icon: TodayIcon },
  { path: '/routine', label: 'Routine', Icon: RoutineIcon },
  { path: '/log', label: 'Log', Icon: LogIcon },
  { path: '/progress', label: 'Progress', Icon: ProgressIcon },
  { path: '/settings', label: 'Settings', Icon: SettingsIcon },
]

// Main screens — all stay mounted, CSS-hidden when inactive to preserve all useState
const MAIN_SCREENS = [
  { path: '/', Component: Today },
  { path: '/routine', Component: Routine },
  { path: '/log', Component: Log },
  { path: '/progress', Component: Progress },
  { path: '/settings', Component: Settings },
]

function isActive(screenPath: string, location: string): boolean {
  if (screenPath === '/') return location === '/'
  return location === screenPath || location.startsWith(screenPath + '/')
}

function NavBar() {
  const [location, navigate] = useLocation()
  // Hide nav on edit sub-route
  if (location.startsWith('/routine/edit/')) return null

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 flex z-30"
      style={{
        background: 'var(--surface)',
        borderTop: '1px solid rgba(200, 168, 216, 0.1)',
        paddingBottom: 'env(safe-area-inset-bottom)',
      }}
    >
      {NAV_ITEMS.map(item => {
        const active = isActive(item.path, location)
        return (
          <button
            key={item.path}
            onClick={() => navigate(item.path)}
            className="flex-1 flex flex-col items-center py-2 gap-0.5 text-xs transition-colors"
            style={{ color: active ? 'var(--accent)' : 'var(--text-muted)' }}
          >
            <item.Icon />
            <span>{item.label}</span>
          </button>
        )
      })}
    </nav>
  )
}

interface Toast {
  id: number
  msg: string
}

export function App() {
  const [location] = useLocation()
  const [toasts, setToasts] = useState<Toast[]>([])


  const showToast = (msg: string) => {
    const id = Date.now()
    setToasts(prev => [...prev, { id, msg }])
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3000)
  }

  useEffect(() => {
    if ('storage' in navigator && 'persist' in navigator.storage) {
      navigator.storage.persist()
    }

    void seedQuestDefinitions()
  }, [])

  const isEditRoute = location.startsWith('/routine/edit/')

  return (
    <ToastContext.Provider value={{ showToast }}>
      <div className="flex flex-col h-screen" style={{ background: 'var(--bg)' }}>
        <main
          className="flex-1 overflow-y-auto"
          style={{ paddingBottom: isEditRoute ? '0' : 'calc(56px + env(safe-area-inset-bottom))' }}
        >
          {/* All main screens stay mounted — CSS-hidden when inactive to preserve state */}
          {MAIN_SCREENS.map(({ path, Component }) => (
            <div
              key={path}
              style={{ display: isActive(path, location) && !isEditRoute ? 'block' : 'none' }}
            >
              <Component />
            </div>
          ))}

          {/* Edit route mounts/unmounts (intentional — fresh state each edit) */}
          {isEditRoute && <EditRoutine />}
        </main>

        <NavBar />

        {/* Toast notifications */}
        <div className="fixed bottom-0 left-0 right-0 flex flex-col items-center gap-2 z-50 pointer-events-none"
          style={{ paddingBottom: 'calc(64px + env(safe-area-inset-bottom))' }}
        >
          {toasts.map(toast => (
            <div
              key={toast.id}
              className="px-4 py-2 rounded-xl text-sm"
              style={{ background: 'var(--surface)', color: 'var(--text)', border: '1px solid rgba(200,168,216,0.2)', boxShadow: '0 4px 12px rgba(0,0,0,0.3)' }}
            >
              {toast.msg}
            </div>
          ))}
        </div>
      </div>
    </ToastContext.Provider>
  )
}
