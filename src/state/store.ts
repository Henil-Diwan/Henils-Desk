import { create } from 'zustand'
import type { CardRef } from '../data/cards'
import { objectById, objectForCard } from '../data/objects'
import type { SheetSnap } from '../ui/layout'

export type TimeOfDay = 'day' | 'night'
export type CameraCommand = 'zoomIn' | 'zoomOut' | 'rotateLeft' | 'rotateRight' | 'reset'

interface AppState {
  /** Room object in focus; the camera flies to it. */
  selectedId: string | null
  /** The detail card being shown. Opens from objects, the timeline, tabs or stat cards. */
  card: CardRef | null
  /** Object under the pointer. */
  hoveredId: string | null
  /** Object reached by keyboard Tab. */
  focusedId: string | null
  timeOfDay: TimeOfDay
  /** One-shot command for the camera rig; `nonce` lets the same command fire twice in a row. */
  cameraCommand: { type: CameraCommand; nonce: number } | null
  /** Compact-layout bottom sheet height. */
  sheetSnap: SheetSnap
  /** The 3D canvas has been created (hides the loading placeholder). */
  sceneReady: boolean
  /** `/#og`: render the room alone for the social preview image. */
  og: boolean
  /** Phone menu (Day/Night, Plain resume) open. */
  menuOpen: boolean
  /** Load intro: camera settles, laptop opens, monitor turns on. Times are performance.now() ms. */
  intro: { startedAt: number | null; doneAt: number | null; skipped: boolean }
  /** Select a room object (or null to close everything); opens its card. */
  select: (id: string | null) => void
  /** Open a card; also focuses the object it belongs to. */
  openCard: (card: CardRef) => void
  closeCard: () => void
  setHovered: (id: string | null) => void
  setFocused: (id: string | null) => void
  setTimeOfDay: (t: TimeOfDay) => void
  sendCameraCommand: (type: CameraCommand) => void
  setSheetSnap: (v: SheetSnap) => void
  setSceneReady: () => void
  setMenuOpen: (v: boolean) => void
  startIntro: () => void
  finishIntro: () => void
  skipIntro: () => void
}

const THEME_KEY = 'henil-desk:time'
const darkQuery = typeof window !== 'undefined' ? window.matchMedia('(prefers-color-scheme: dark)') : null

/** The visitor's own Day/Night choice, if they made one; it beats the OS setting. */
function savedTime(): TimeOfDay | null {
  try {
    const v = localStorage.getItem(THEME_KEY)
    return v === 'day' || v === 'night' ? v : null
  } catch {
    return null
  }
}

const initialTime: TimeOfDay = savedTime() ?? (darkQuery?.matches ? 'night' : 'day')


export const useAppStore = create<AppState>((set) => ({
  selectedId: null,
  card: null,
  hoveredId: null,
  focusedId: null,
  timeOfDay: initialTime,
  cameraCommand: null,
  sheetSnap: 'peek',
  sceneReady: false,
  og: typeof window !== 'undefined' && window.location.hash === '#og',
  menuOpen: false,
  intro: { startedAt: null, doneAt: null, skipped: false },
  // Opening a card raises a peeking sheet to half height so the card is readable.
  select: (id) =>
    set((s) => ({
      selectedId: id,
      card: objectById(id)?.card ?? null,
      sheetSnap: id && s.sheetSnap === 'peek' ? 'half' : s.sheetSnap,
    })),
  openCard: (card) =>
    set((s) => ({
      card,
      selectedId: objectForCard(card)?.id ?? null,
      sheetSnap: s.sheetSnap === 'peek' ? 'half' : s.sheetSnap,
    })),
  closeCard: () => set({ card: null, selectedId: null }),
  setHovered: (hoveredId) => set({ hoveredId }),
  setFocused: (focusedId) => set({ focusedId }),
  setTimeOfDay: (timeOfDay) => {
    try {
      localStorage.setItem(THEME_KEY, timeOfDay)
    } catch {
      // Storage blocked: the choice just lasts for this visit.
    }
    set({ timeOfDay })
  },
  sendCameraCommand: (type) => set((s) => ({ cameraCommand: { type, nonce: (s.cameraCommand?.nonce ?? 0) + 1 } })),
  setSheetSnap: (sheetSnap) => set({ sheetSnap }),
  setSceneReady: () => set({ sceneReady: true }),
  setMenuOpen: (menuOpen) => set({ menuOpen }),
  startIntro: () => set({ intro: { startedAt: performance.now(), doneAt: null, skipped: false } }),
  finishIntro: () => set((s) => (s.intro.doneAt ? s : { intro: { ...s.intro, doneAt: performance.now() } })),
  skipIntro: () =>
    set((s) =>
      s.intro.doneAt ? s : { intro: { startedAt: s.intro.startedAt ?? performance.now(), doneAt: performance.now(), skipped: true } },
    ),
}))

/** The object to show a label and outline for: keyboard focus wins, then hover, then selection. */
export const useActiveId = () =>
  useAppStore((s) => s.focusedId ?? s.hoveredId ?? s.selectedId)

// Follow OS light/dark changes until the visitor picks Day or Night themselves.
darkQuery?.addEventListener('change', (e) => {
  if (!savedTime()) useAppStore.setState({ timeOfDay: e.matches ? 'night' : 'day' })
})

// Panels and page colors follow the same switch.
if (typeof document !== 'undefined') {
  const apply = (t: TimeOfDay) => {
    document.documentElement.dataset.time = t
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', t === 'night' ? '#0E1626' : '#E9EEF5')
  }
  apply(useAppStore.getState().timeOfDay)
  useAppStore.subscribe((s, prev) => {
    if (s.timeOfDay !== prev.timeOfDay) apply(s.timeOfDay)
  })
}
