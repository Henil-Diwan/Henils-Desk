import { useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import { devTriggers } from './motion'

/**
 * Dev only: exposes the previous frame's draw calls (main + shadow pass) as
 * `window.__drawCalls`, and `window.__motion.trigger('phone' | 'plane')` to
 * fire timed effects immediately for screenshots.
 */
export function DevStats() {
  useEffect(() => {
    Object.assign(window, { __motion: { trigger: (name: string) => (devTriggers[name] = performance.now()) } })
  }, [])
  useFrame(({ gl }) => {
    Object.assign(window, { __drawCalls: gl.info.render.calls })
  })
  return null
}
