// Panel geometry shared by the CSS layout and the camera framing.
// Keep these numbers in sync with src/styles/panels.css.

/** Below this width the layout switches to the compact one (bottom sheet). */
export const COMPACT_MAX = 1179
/** Below this width the top bar shrinks to logo + icons. */
export const PHONE_MAX = 640

export const DESKTOP = {
  gutter: 24,
  topBar: 64,
  /** Top of the side panels (detail card, view controls). */
  panelTop: 80,
  rightColumn: 360,
} as const

export const COMPACT = {
  topBar: 64,
  topBarPhone: 56,
} as const

export type SheetSnap = 'peek' | 'half' | 'full'

/** Bottom-sheet height in px for each snap point. Peek shows the handle and tab bar. */
export function sheetHeight(snap: SheetSnap, viewportHeight: number) {
  if (snap === 'peek') return 128
  return Math.round(viewportHeight * (snap === 'half' ? 0.5 : 0.88))
}

export interface Insets {
  top: number
  right: number
  bottom: number
  left: number
}

/**
 * The part of the viewport not covered by panels, where the room should sit.
 * On compact layouts the bottom sheet's snap decides how much is left; a
 * full-height sheet leaves the room framed as for half (it's mostly hidden then).
 */
export function viewInsets(width: number, height: number, snap: SheetSnap = 'half', og = false): Insets {
  // Social preview image: the room alone, with room for the name lockup on the left.
  if (og) return { top: 36, right: 40, bottom: 36, left: Math.round(width * 0.36) }
  if (width <= COMPACT_MAX) {
    const bar = width <= PHONE_MAX ? COMPACT.topBarPhone : COMPACT.topBar
    const sheet = sheetHeight(snap === 'full' ? 'half' : snap, height)
    return { top: bar + 4, right: 4, bottom: sheet + 4, left: 4 }
  }
  const d = DESKTOP
  return {
    top: d.topBar + 4,
    right: d.gutter * 2 + d.rightColumn,
    bottom: 4,
    left: d.gutter,
  }
}
