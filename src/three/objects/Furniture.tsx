// Non-interactive furniture: desk, chair, rug, plant. Each is one merged draw call.
import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Group } from 'three'
import { Body, useModel } from '../Body'
import { BACK_WALL_Z } from '../dims'
import { DESK, DESK_CENTER_X, DESK_CENTER_Z, PLACE } from '../layout'
import { ambientOn } from '../motion'
import { palette } from '../palette'
import type { Piece } from '../merge'
import { cyl, lathe, rbox, roundedSlab, sphere } from './geo'

export function Desk() {
  const geometry = useModel(() => {
    const w = DESK.x1 - DESK.x0
    const legH = DESK.top - DESK.thickness
    const pieces: Piece[] = [
      { g: rbox(w, DESK.thickness, DESK.depth, 0.05, 3), c: palette.desk, p: [DESK_CENTER_X, DESK.top - DESK.thickness / 2, DESK_CENTER_Z] },
    ]
    const zFront = DESK_CENTER_Z + DESK.depth / 2 - 0.22
    const zBack = BACK_WALL_Z + 0.22
    for (const x of [DESK.x0 + 0.3, DESK.x1 - 0.3]) {
      for (const z of [zFront, zBack]) pieces.push({ g: rbox(0.1, legH, 0.1, 0.02), c: palette.metal, p: [x, legH / 2, z] })
      // Foot and top rail tie each leg pair together.
      pieces.push({ g: rbox(0.1, 0.08, DESK.depth - 0.34, 0.02), c: palette.metal, p: [x, 0.04, DESK_CENTER_Z] })
      pieces.push({ g: rbox(0.08, 0.12, DESK.depth - 0.4, 0.02), c: palette.metal, p: [x, legH - 0.06, DESK_CENTER_Z] })
    }
    pieces.push({ g: rbox(w - 0.6, 0.12, 0.06, 0.02), c: palette.metal, p: [DESK_CENTER_X, legH - 0.25, zBack] })
    return pieces
  })
  return <Body geometry={geometry} />
}

export function Chair() {
  const { p, r } = PLACE.chair
  const geometry = useModel(() => {
    const seatY = 1.12
    const pieces: Piece[] = []
    // Five-star base with casters.
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2
      const cx = Math.cos(a) * 0.36
      const cz = Math.sin(a) * 0.36
      pieces.push({ g: rbox(0.72, 0.07, 0.1, 0.03), c: palette.metal, p: [cx / 2, 0.17, cz / 2], r: [0, -a, 0] })
      pieces.push({ g: sphere(0.065, 10, 8), c: palette.metal, p: [cx, 0.065, cz] })
    }
    pieces.push({ g: cyl(0.05, 0.06, seatY - 0.2, 14), c: palette.silver, p: [0, (seatY - 0.2) / 2 + 0.15, 0] })
    pieces.push({ g: rbox(0.98, 0.16, 0.92, 0.07, 3), c: palette.accent, p: [0, seatY, 0] })
    // Back, slightly reclined.
    pieces.push({ g: rbox(0.12, 0.6, 0.08, 0.03), c: palette.metal, p: [0, seatY + 0.28, 0.43] })
    pieces.push({ g: rbox(0.92, 0.82, 0.14, 0.07, 3), c: palette.accent, p: [0, seatY + 0.72, 0.5], r: [0.12, 0, 0] })
    // Armrests.
    for (const x of [-0.5, 0.5]) {
      pieces.push({ g: rbox(0.06, 0.3, 0.06, 0.02), c: palette.metal, p: [x, seatY + 0.2, 0.08] })
      pieces.push({ g: rbox(0.1, 0.06, 0.5, 0.03), c: palette.metal, p: [x, seatY + 0.36, 0.05] })
    }
    return pieces
  })
  return <Body geometry={geometry} position={p} rotation={[0, r, 0]} />
}

export function Rug() {
  const geometry = useModel(() => [
    { g: roundedSlab(4.4, 3.3, 0.035, 0.35), c: palette.rug },
    { g: roundedSlab(3.9, 2.8, 0.04, 0.25), c: palette.rugBorder, p: [0, 0, 0] },
    { g: roundedSlab(3.7, 2.6, 0.045, 0.2), c: palette.rug, p: [0, 0, 0] },
  ])
  return <Body geometry={geometry} position={PLACE.rug.p} castShadow={false} />
}

/** Pot is static; the leaves sway gently. */
export function Plant() {
  const leavesRef = useRef<Group>(null)
  useFrame(({ clock }) => {
    const g = leavesRef.current
    if (!g) return
    const t = ambientOn() ? clock.elapsedTime : 0
    g.rotation.z = Math.sin(t * 2 * Math.PI * 0.25) * 0.025
    g.rotation.x = Math.sin(t * 2 * Math.PI * 0.19 + 1.3) * 0.02
  })
  const pot = useModel(() => [
    // Open-topped pot: the profile rolls over the rim and down the inside wall,
    // so the soil sits below the rim instead of sharing a plane with it.
    {
      g: lathe([[0, 0], [0.3, 0], [0.33, 0.04], [0.42, 0.72], [0.45, 0.76], [0.42, 0.79], [0.39, 0.77], [0.37, 0.66], [0, 0.66]]),
      c: palette.ceramic,
    },
    { g: cyl(0.375, 0.375, 0.02, 28), c: palette.soil, p: [0, 0.7, 0] },
  ])
  const leaves = useModel(() => {
    const pieces: Piece[] = []
    const colors = [palette.plantLeaf, palette.plantLeafDark, palette.plantLeafLight]
    const count = 11
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + (i % 2) * 0.3
      const tilt = 0.35 + (i % 3) * 0.18
      const len = 0.55 + ((i * 7) % 5) * 0.08
      // A leaf is a squashed sphere, stood on its end, tilted outward.
      const g = sphere(1, 12, 8)
      g.scale(0.13, len, 0.035)
      g.translate(0, len, 0)
      pieces.push({ g, c: colors[i % 3]!, p: [0, 0.7, 0], r: [tilt * Math.cos(a), a, tilt * Math.sin(a)] })
    }
    return pieces
  })
  return (
    <group position={PLACE.plant.p}>
      <Body geometry={pot} />
      {/* Pivot at the soil so the leaves bend from their base. */}
      <group ref={leavesRef} position={[0, 0.7, 0]}>
        <group position={[0, -0.7, 0]}>
          <Body geometry={leaves} />
        </group>
      </group>
    </group>
  )
}
