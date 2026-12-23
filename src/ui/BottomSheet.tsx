import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { useAppStore } from '../state/store'
import { CardView } from './DetailCard'
import { sheetHeight, type SheetSnap } from './layout'
import { Tabs } from './TabsPanel'

const SNAPS: SheetSnap[] = ['peek', 'half', 'full']
const TAP_SLOP = 6 // px of movement still counted as a tap
const FLING = 0.45 // px/ms: a quick swipe goes to the next snap in that direction
const CLOSE_BELOW = 60 // px under peek height that closes an open card

function useViewportHeight() {
  const [h, setH] = useState(() => window.innerHeight)
  useEffect(() => {
    const on = () => setH(window.innerHeight)
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])
  return h
}

/**
 * Compact layouts: one sheet at the bottom with three heights. It shows the
 * open card, or the timeline and lists as tabs when nothing is open. Drag or
 * swipe the handle to resize; tap it to step between half and full.
 */
export function BottomSheet() {
  const card = useAppStore((s) => s.card)
  const snap = useAppStore((s) => s.sheetSnap)
  const setSnap = useAppStore((s) => s.setSheetSnap)
  const closeCard = useAppStore((s) => s.closeCard)
  const vh = useViewportHeight()
  const [dragH, setDragH] = useState<number | null>(null)
  const drag = useRef<{ y: number; h: number; t: number; lastY: number; lastT: number } | null>(null)

  const heights = SNAPS.map((s) => sheetHeight(s, vh))
  const height = dragH ?? sheetHeight(snap, vh)

  const onDown = (e: PointerEvent<HTMLButtonElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    const now = performance.now()
    drag.current = { y: e.clientY, h: sheetHeight(snap, vh), t: now, lastY: e.clientY, lastT: now }
  }

  const onMove = (e: PointerEvent<HTMLButtonElement>) => {
    const d = drag.current
    if (!d) return
    if (Math.abs(e.clientY - d.y) < TAP_SLOP && dragH === null) return
    d.lastY = e.clientY
    d.lastT = performance.now()
    setDragH(Math.max(56, Math.min(vh * 0.94, d.h + (d.y - e.clientY))))
  }

  const onUp = (e: PointerEvent<HTMLButtonElement>) => {
    const d = drag.current
    drag.current = null
    if (!d) return
    const moved = d.y - e.clientY // positive = up
    if (dragH === null || Math.abs(moved) < TAP_SLOP) {
      setDragH(null)
      setSnap(snap === 'full' ? 'half' : snap === 'half' ? 'full' : 'half')
      return
    }
    const h = d.h + moved
    // Dragged well below peek with a card open: close the card.
    if (card && h < heights[0]! - CLOSE_BELOW) {
      closeCard()
      setSnap('peek')
      setDragH(null)
      return
    }
    const dt = Math.max(1, performance.now() - d.t)
    const v = moved / dt
    const i = SNAPS.indexOf(snap)
    let next: SheetSnap
    if (Math.abs(v) > FLING) {
      next = SNAPS[Math.max(0, Math.min(SNAPS.length - 1, i + (v > 0 ? 1 : -1)))]!
    } else {
      const nearest = heights.reduce((best, sh, k) => (Math.abs(sh - h) < Math.abs(heights[best]! - h) ? k : best), 0)
      next = SNAPS[nearest]!
    }
    setDragH(null)
    setSnap(next)
  }

  return (
    <section
      className="sheet panel"
      data-snap={snap}
      data-dragging={dragH !== null}
      style={{ height }}
      aria-labelledby={card ? 'detail-title' : undefined}
      aria-label={card ? undefined : 'Timeline, projects, skills and certifications'}
    >
      <button
        type="button"
        className="sheet__handle"
        aria-label={snap === 'full' ? 'Shrink panel' : 'Expand panel'}
        aria-expanded={snap === 'full'}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={() => {
          drag.current = null
          setDragH(null)
        }}
      >
        <span />
      </button>
      {card ? (
        <div className="sheet__content">
          <CardView showOverview={false} />
        </div>
      ) : (
        <div
          className="sheet__content sheet__content--tabs"
          // At peek only the tab bar shows; picking a tab raises the sheet so its list is visible.
          onClickCapture={() => snap === 'peek' && setSnap('half')}
        >
          <Tabs tabs={['timeline', 'projects', 'skills', 'certs']} id="sheet-tabs" labels={{ certs: 'Certs' }} />
        </div>
      )}
    </section>
  )
}
