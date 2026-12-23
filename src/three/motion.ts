// Shared timing for all motion. Components read these inside useFrame.
import { useAppStore } from '../state/store'

const query =
  typeof window !== 'undefined' ? window.matchMedia('(prefers-reduced-motion: reduce)') : null

/** True when the viewer asked for reduced motion. Read live so a settings change applies at once. */
export const reducedMotion = () => query?.matches ?? false

/** Ambient motion (sway, steam, timers) runs unless the viewer asked for reduced motion. */
export const ambientOn = () => !reducedMotion()

/**
 * Seconds since the load intro started: -1 before it starts (hold the opening
 * pose), Infinity once it's done or skipped, and Infinity at once under
 * reduced motion (everything shows its final state).
 */
export function introElapsed(): number {
  if (reducedMotion()) return Infinity
  const { intro } = useAppStore.getState()
  if (intro.doneAt !== null && intro.skipped) return Infinity
  if (intro.startedAt === null) return -1
  return (performance.now() - intro.startedAt) / 1000
}

/**
 * Seconds since the intro finished (or was skipped); -1 before. Ambient timers
 * (phone buzz, plane) count from here so they don't fire during the intro.
 */
export function sinceIntro(): number {
  if (reducedMotion()) return -1
  const { doneAt } = useAppStore.getState().intro
  return doneAt === null ? -1 : (performance.now() - doneAt) / 1000
}

/**
 * Where a repeating event is in its cycle: seconds into the current run, or -1
 * between runs. `first` is when the first run starts, `period` the repeat.
 * Dev triggers (window.__motion.trigger) start a run immediately.
 */
export function cycle(name: string, t: number, first: number, period: number, duration: number): number {
  const forced = devTriggers[name]
  if (forced !== undefined) {
    const s = (performance.now() - forced) / 1000
    if (s < duration) return s
    delete devTriggers[name]
  }
  if (t < first) return -1
  const s = (t - first) % period
  return s < duration ? s : -1
}

/** Dev-only: event name → performance.now() when it was forced. */
export const devTriggers: Record<string, number> = {}

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x))
export const easeInOut = (x: number) => (x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2)
export const easeOutBack = (x: number) => {
  const c1 = 1.4
  const c3 = c1 + 1
  return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2
}
