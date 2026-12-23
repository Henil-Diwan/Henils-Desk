import { createContext, useContext, useRef, type ReactNode } from 'react'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { Outlines, useCursor } from '@react-three/drei'
import { easing } from 'maath'
import { Vector3, type Group, type Mesh, type ShaderMaterial } from 'three'
import { useAppStore } from '../../state/store'
import { BlobShadow } from '../BlobShadow'
import { activate } from './activation'
import type { V3 } from '../layout'
import { palette } from '../palette'
import { reducedMotion } from '../motion'

interface State {
  active: boolean
  selected: boolean
}

const InteractiveContext = createContext<State>({ active: false, selected: false })

/** Hover lift directions, in the object's parent space. */
export const LIFT = {
  desk: [0, 0.2, 0] as V3,
  backWall: [0, 0, 0.12] as V3,
  sideWall: [0.12, 0, 0] as V3,
  none: [0, 0, 0] as V3,
}

interface Props {
  id: string
  position?: V3
  rotation?: V3
  lift?: V3
  /** Extra offset while selected (e.g. a book sliding off the shelf). */
  selectedOffset?: V3
  /** Soft contact shadow under desk objects that spreads as the object lifts. */
  shadow?: { width: number; depth: number }
  /** Also lift while this other object is active (things pinned onto it). */
  liftWith?: string
  children: ReactNode
}

const CLICK_SLOP = 6 // px; a drag that rotates the camera is not a click
const SHADOW_OPACITY = 0.2

/**
 * Wraps one clickable object: hover lift, pointer cursor, click to select,
 * and shares hover/selected state with `ActiveOutline` children.
 */
export function Interactive({
  id,
  position,
  rotation,
  lift = LIFT.desk,
  selectedOffset,
  shadow,
  liftWith,
  children,
}: Props) {
  const liftRef = useRef<Group>(null)
  const shadowRef = useRef<Mesh>(null)
  const goal = useRef(new Vector3())

  const hovered = useAppStore((s) => s.hoveredId === id)
  const focused = useAppStore((s) => s.focusedId === id)
  const selected = useAppStore((s) => s.selectedId === id)
  const active = hovered || focused || selected
  const hostActive = useAppStore(
    (s) => liftWith !== undefined && (s.hoveredId === liftWith || s.focusedId === liftWith || s.selectedId === liftWith),
  )
  useCursor(hovered)

  const liftLength = Math.hypot(...lift) || 1

  useFrame((_, dt) => {
    const g = liftRef.current
    if (!g) return
    goal.current.set(0, 0, 0)
    if (active || hostActive) goal.current.set(...lift)
    if (selected && selectedOffset) {
      goal.current.x += selectedOffset[0]
      goal.current.y += selectedOffset[1]
      goal.current.z += selectedOffset[2]
    }
    if (reducedMotion()) g.position.copy(goal.current)
    else easing.damp3(g.position, goal.current, 0.12, dt)

    const sh = shadowRef.current
    if (sh) {
      const k = Math.min(1, g.position.y / liftLength)
      const u = (sh.material as ShaderMaterial).uniforms
      u.uOpacity!.value = SHADOW_OPACITY * (1 - 0.45 * k)
      u.uSpread!.value = 0.08 * (1 + 2.5 * k)
    }
  })

  const onOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    useAppStore.getState().setHovered(id)
  }
  const onOut = () => {
    if (useAppStore.getState().hoveredId === id) useAppStore.getState().setHovered(null)
  }
  const onClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation()
    if (e.delta > CLICK_SLOP) return
    activate(id)
  }

  return (
    <group position={position} rotation={rotation}>
      <group ref={liftRef} onPointerOver={onOver} onPointerOut={onOut} onClick={onClick}>
        <InteractiveContext.Provider value={{ active, selected }}>{children}</InteractiveContext.Provider>
      </group>
      {shadow && (
        <BlobShadow
          ref={shadowRef}
          width={shadow.width}
          depth={shadow.depth}
          spread={0.12}
          radius={0.06}
          opacity={SHADOW_OPACITY}
          position={[0, 0.004, 0]}
        />
      )}
    </group>
  )
}

/** Put inside a mesh: draws an accent outline while its object is hovered, focused or selected. */
export function ActiveOutline() {
  const { active, selected } = useContext(InteractiveContext)
  if (!active) return null
  // drei 10.7's shader has the `screenspace` branches swapped: `false` is the
  // one that offsets in pixels, so thickness here is in screen pixels.
  return <Outlines screenspace={false} thickness={selected ? 3 : 2} color={palette.accent} angle={0.6} />
}

export const useInteractiveState = () => useContext(InteractiveContext)
