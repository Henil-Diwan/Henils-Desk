import { useFrame } from '@react-three/fiber'
import { easing } from 'maath'
import { useAppStore } from '../state/store'
import { reducedMotion } from './motion'

/**
 * How "night" the room is right now, 0 (day) to 1 (night), eased so lights,
 * sky and screens change together. Read `night.value` inside useFrame.
 */
export const night = { value: useAppStore.getState().timeOfDay === 'night' ? 1 : 0 }

const SMOOTH = 0.35 // damping smooth time, ≈1.2 s to settle

/** Mount once in the scene (before anything that reads `night`). */
export function NightDriver() {
  useFrame((_, dt) => {
    const goal = useAppStore.getState().timeOfDay === 'night' ? 1 : 0
    if (reducedMotion()) night.value = goal
    else easing.damp(night, 'value', goal, SMOOTH, dt)
  })
  return null
}

/** Linear blend helper. */
export const mix = (a: number, b: number, t: number) => a + (b - a) * t

/** Screen brightness: a touch dimmer by day so screens visibly glow at night. */
export const screenLevel = () => mix(0.9, 1, night.value)
