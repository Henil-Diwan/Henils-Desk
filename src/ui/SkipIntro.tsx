import { useEffect } from 'react'
import { useAppStore } from '../state/store'

/**
 * While the load intro plays, any click, scroll or key skips it. The pill
 * makes that discoverable. It never shows under reduced motion (no intro).
 */
export function SkipIntro() {
  const running = useAppStore((s) => s.intro.startedAt !== null && s.intro.doneAt === null)
  const skip = useAppStore((s) => s.skipIntro)

  useEffect(() => {
    if (!running) return
    const opts = { capture: true, passive: true } as const
    window.addEventListener('pointerdown', skip, opts)
    window.addEventListener('wheel', skip, opts)
    window.addEventListener('keydown', skip, opts)
    return () => {
      window.removeEventListener('pointerdown', skip, opts)
      window.removeEventListener('wheel', skip, opts)
      window.removeEventListener('keydown', skip, opts)
    }
  }, [running, skip])

  if (!running) return null
  return (
    <button type="button" className="skip-intro" onClick={skip}>
      Skip intro
    </button>
  )
}
