// Non-interactive things on the desk: lamp, mug, speaker.
import { useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { Color, MeshStandardMaterial } from 'three'
import { Body, useModel } from '../Body'
import { PLACE, type V3 } from '../layout'
import { palette } from '../palette'
import { night } from '../useNight'
import { box, cyl, rbox, sphere, torus } from './geo'

// Lamp arm joints in the lamp's local space.
const ARM_A = 0.95
const ARM_B = 0.8
const A1 = 0.32 // first arm leans back from vertical
const A2 = 1.25 // second arm reaches forward and down
const J1: V3 = [0, 0.06 + Math.cos(A1) * ARM_A, -Math.sin(A1) * ARM_A]
const J2: V3 = [0, J1[1] + Math.cos(A2) * ARM_B, J1[2] + Math.sin(A2) * ARM_B]
const BULB_LOCAL: V3 = [J2[0], J2[1] - 0.22, J2[2] + 0.11]

/** The bulb's world position (the night lamp light sits just under it). */
export function lampBulbWorld(): V3 {
  const r = PLACE.lamp.r
  const [x, y, z] = BULB_LOCAL
  return [
    PLACE.lamp.p[0] + x * Math.cos(r) + z * Math.sin(r),
    PLACE.lamp.p[1] + y,
    PLACE.lamp.p[2] - x * Math.sin(r) + z * Math.cos(r),
  ]
}

const BULB_OFF = new Color('#FFF3C4')
const BULB_ON = new Color('#FFD27A')

export function DeskLamp() {
  const bulb = useMemo(() => new MeshStandardMaterial({ color: BULB_OFF, emissive: BULB_ON, emissiveIntensity: 0 }), [])
  useFrame(() => {
    bulb.emissiveIntensity = night.value * 2.2
  })
  const geometry = useModel(() => {
    const j1 = J1
    const j2 = J2
    return [
      { g: cyl(0.2, 0.22, 0.06, 28), c: palette.metal, p: [0, 0.03, 0] },
      { g: cyl(0.025, 0.025, ARM_A, 10), c: palette.metal, p: [0, 0.06 + j1[1] / 2 - 0.03, j1[2] / 2], r: [-A1, 0, 0] },
      { g: sphere(0.045, 12, 8), c: palette.metal, p: j1 },
      { g: cyl(0.022, 0.022, ARM_B, 10), c: palette.metal, p: [0, (j1[1] + j2[1]) / 2, (j1[2] + j2[2]) / 2], r: [A2, 0, 0] },
      { g: sphere(0.04, 12, 8), c: palette.metal, p: j2 },
      // Shade points down and slightly forward; the bulb peeks out underneath.
      { g: cyl(0.07, 0.2, 0.26, 24), c: palette.metal, p: [j2[0], j2[1] - 0.1, j2[2] + 0.06], r: [0.35, 0, 0] },
    ]
  })
  return (
    <group position={PLACE.lamp.p} rotation={[0, PLACE.lamp.r, 0]}>
      <Body geometry={geometry} />
      {/* Separate so it can glow at night. */}
      <mesh position={BULB_LOCAL} material={bulb}>
        <sphereGeometry args={[0.07, 14, 10]} />
      </mesh>
    </group>
  )
}

/** Mug; steam is added in Phase 4 above its rim (y ≈ 0.28). */
export function Mug() {
  const geometry = useModel(() => [
    { g: cyl(0.12, 0.11, 0.26, 24), c: '#FFFFFF', p: [0, 0.13, 0] },
    { g: cyl(0.105, 0.105, 0.01, 24), c: '#6B4430', p: [0, 0.25, 0] },
    { g: cyl(0.122, 0.112, 0.05, 24), c: palette.accent, p: [0, 0.07, 0] },
    { g: torus(0.07, 0.018, Math.PI, 8, 16), c: '#FFFFFF', p: [0.12, 0.14, 0], r: [0, 0, -Math.PI / 2] },
  ])
  return <Body geometry={geometry} position={PLACE.mug.p} rotation={[0, 0.6, 0]} />
}

export function Speaker() {
  const geometry = useModel(() => [
    { g: rbox(0.34, 0.52, 0.3, 0.05, 3), c: palette.metal, p: [0, 0.26, 0] },
    { g: cyl(0.11, 0.11, 0.03, 24), c: '#3E485C', p: [0, 0.31, 0.15], r: [Math.PI / 2, 0, 0] },
    { g: cyl(0.05, 0.05, 0.035, 20), c: '#56627A', p: [0, 0.31, 0.155], r: [Math.PI / 2, 0, 0] },
    { g: cyl(0.04, 0.04, 0.03, 18), c: '#3E485C', p: [0, 0.12, 0.15], r: [Math.PI / 2, 0, 0] },
    { g: box(0.04, 0.012, 0.01), c: palette.gold, p: [0, 0.46, 0.151] },
  ])
  return <Body geometry={geometry} position={PLACE.speaker.p} rotation={[0, PLACE.speaker.r, 0]} />
}
