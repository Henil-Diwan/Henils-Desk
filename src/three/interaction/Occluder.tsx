import type { ReactNode } from 'react'
import type { ThreeEvent } from '@react-three/fiber'
import { useAppStore } from '../../state/store'

const CLICK_SLOP = 6

/**
 * Non-interactive geometry (walls, floor, furniture). R3F passes pointer
 * events through to everything under the cursor, so solid things must stop
 * them, or objects hidden behind a wall would light up. A plain click on
 * one counts as clicking empty space and closes the open card.
 */
export function Occluder({ children }: { children: ReactNode }) {
  const stop = (e: ThreeEvent<PointerEvent>) => e.stopPropagation()
  const onClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation()
    if (e.delta <= CLICK_SLOP) useAppStore.getState().select(null)
  }
  return (
    <group onPointerOver={stop} onPointerMove={stop} onClick={onClick}>
      {children}
    </group>
  )
}
