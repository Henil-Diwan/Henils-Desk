import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  BufferAttribute,
  BufferGeometry,
  Color,
  MeshBasicMaterial,
  Object3D,
  Shape,
  ShapeGeometry,
  type InstancedMesh,
  type Mesh,
} from 'three'
import { SKY_Z, WINDOW } from '../dims'
import { softPointsMaterial } from '../effects/softPoints'
import { ambientOn, cycle, sinceIntro } from '../motion'
import { night } from '../useNight'
import { palette } from '../palette'

// Flat silhouettes layered just in front of the sky, inside the wall slab
// (see SKY_Z in dims.ts), so they only show through the window. x is relative to a
// window centered at x = 2.4; the group shifts it to the actual window.
const BASE_Y = 2.2
/** Silhouettes extend behind the wall; only the window's glass and frame take pointer events. */
const noRaycast = () => null
const FAR: [number, number, number][] = [
  // [left x, width, height above base]
  [-0.2, 0.55, 1.5], [0.35, 0.36, 2.2], [0.71, 0.6, 1.7], [1.31, 0.4, 2.5], [1.71, 0.55, 1.4],
  [2.26, 0.32, 2.0], [2.58, 0.6, 2.7], [3.18, 0.45, 1.6], [3.63, 0.5, 2.1], [4.13, 0.7, 1.3],
]
const NEAR: [number, number, number][] = [
  [0.1, 0.75, 1.05], [0.95, 0.5, 1.45], [1.55, 0.85, 0.95], [2.5, 0.5, 1.25], [3.05, 0.75, 0.85], [3.85, 0.65, 1.15],
]
const PALMS: { x: number; top: number; lean: number }[] = [
  { x: 1.25, top: 4.35, lean: 0.12 },
  { x: 3.55, top: 4.75, lean: -0.1 },
  { x: 3.85, top: 4.2, lean: 0.14 },
]

function rects(list: [number, number, number][]) {
  return list.map(([x, w, h]) => {
    const s = new Shape()
    s.moveTo(x, BASE_Y)
    s.lineTo(x + w, BASE_Y)
    s.lineTo(x + w, BASE_Y + h)
    s.lineTo(x, BASE_Y + h)
    s.closePath()
    return s
  })
}

/** A palm: a gently curved trunk plus drooping lens-shaped fronds. */
function palm({ x, top, lean }: { x: number; top: number; lean: number }) {
  const shapes: Shape[] = []
  const trunk = new Shape()
  const tx = x + lean
  trunk.moveTo(x - 0.035, BASE_Y)
  trunk.quadraticCurveTo(x + lean * 0.2 - 0.03, (BASE_Y + top) / 2, tx - 0.022, top)
  trunk.lineTo(tx + 0.022, top)
  trunk.quadraticCurveTo(x + lean * 0.2 + 0.03, (BASE_Y + top) / 2, x + 0.035, BASE_Y)
  trunk.closePath()
  shapes.push(trunk)

  const angles = [200, 160, 130, 95, 55, 20, -20]
  for (const deg of angles) {
    const a = (deg * Math.PI) / 180
    const len = 0.45 + (Math.abs(deg - 90) / 90) * 0.12
    const droop = Math.abs(Math.cos(a)) * 0.18
    const rot = (px: number, py: number): [number, number] => [
      tx + px * Math.cos(a) - py * Math.sin(a),
      top + px * Math.sin(a) + py * Math.cos(a) - (px / len) ** 2 * droop,
    ]
    const leaf = new Shape()
    leaf.moveTo(...rot(0, 0))
    leaf.quadraticCurveTo(...rot(len * 0.5, 0.07), ...rot(len, 0))
    leaf.quadraticCurveTo(...rot(len * 0.5, -0.05), ...rot(0, 0))
    shapes.push(leaf)
  }
  return shapes
}

const LAYER_Z = { far: SKY_Z + 0.03, near: SKY_Z + 0.07, palms: SKY_Z + 0.11 }

/** Silhouette material that darkens from its day color to its night color. */
function useNightColor(day: string, nightColor: string) {
  const m = useMemo(() => new MeshBasicMaterial({ color: day, toneMapped: false }), [day])
  const c = useMemo(() => ({ day: new Color(day), night: new Color(nightColor) }), [day, nightColor])
  useFrame(() => m.color.lerpColors(c.day, c.night, night.value))
  return m
}

/** Lit windows on the buildings, one instanced draw call, fading in at night. */
function CityLights() {
  const ref = useRef<InstancedMesh>(null)
  const material = useMemo(
    () => new MeshBasicMaterial({ color: '#FFD98A', transparent: true, opacity: 0, depthWrite: false, toneMapped: false }),
    [],
  )
  const dots = useMemo(() => {
    const out: [number, number, number][] = []
    const add = (list: [number, number, number][], z: number, seed: number) =>
      list.forEach(([x, w, h], b) => {
        for (let col = x + 0.07; col < x + w - 0.04; col += 0.11)
          for (let row = BASE_Y + 0.12; row < BASE_Y + h - 0.08; row += 0.15) {
            // Deterministic "random" so the same windows are lit on every load.
            const r = Math.abs(Math.sin(col * 12.9898 + row * 78.233 + b * 3.1 + seed) * 43758.5453) % 1
            if (r < 0.32) out.push([col, row, z + 0.004])
          }
      })
    add(FAR, LAYER_Z.far, 1)
    add(NEAR, LAYER_Z.near, 7)
    return out
  }, [])

  useLayoutEffect(() => {
    const m = ref.current
    if (!m) return
    const o = new Object3D()
    dots.forEach((p, i) => {
      o.position.set(...p)
      o.updateMatrix()
      m.setMatrixAt(i, o.matrix)
    })
    m.instanceMatrix.needsUpdate = true
  }, [dots])

  useFrame(({ clock }) => {
    const n = night.value
    material.opacity = n * (0.85 + 0.15 * Math.sin(clock.elapsedTime * 0.7))
    if (ref.current) ref.current.visible = n > 0.01
  })

  return (
    <instancedMesh ref={ref} args={[undefined, material, dots.length]} raycast={noRaycast} frustumCulled={false}>
      <planeGeometry args={[0.045, 0.06]} />
    </instancedMesh>
  )
}

/** A few soft stars in the sky layer, fading in at night. */
function Stars() {
  const COUNT = 40
  const { geometry, material, seeds } = useMemo(() => {
    const g = new BufferGeometry()
    const pos = new Float32Array(COUNT * 3)
    const seeds: number[] = []
    for (let i = 0; i < COUNT; i++) {
      const rx = Math.abs(Math.sin(i * 91.7) * 1000) % 1
      const ry = Math.abs(Math.sin(i * 37.3 + 4) * 1000) % 1
      pos.set([-0.6 + rx * 4.2, BASE_Y + 1.6 + ry * 2.4, SKY_Z + 0.006], i * 3)
      seeds.push(i * 2.3)
    }
    g.setAttribute('position', new BufferAttribute(pos, 3))
    g.setAttribute('aSize', new BufferAttribute(new Float32Array(COUNT).map((_, i) => 0.035 + (i % 3) * 0.015), 1))
    g.setAttribute('aAlpha', new BufferAttribute(new Float32Array(COUNT), 1))
    return { geometry: g, material: softPointsMaterial('#FFFFFF', true), seeds }
  }, [])

  useFrame(({ clock, camera, gl }) => {
    material.uniforms.uScale!.value = camera.zoom * gl.getPixelRatio()
    const n = night.value
    const alpha = geometry.getAttribute('aAlpha') as BufferAttribute
    const t = ambientOn() ? clock.elapsedTime : 0
    for (let i = 0; i < COUNT; i++) alpha.setX(i, n * (0.55 + 0.45 * Math.sin(t * 1.1 + seeds[i]!)))
    alpha.needsUpdate = true
  })

  return <points geometry={geometry} material={material} raycast={noRaycast} frustumCulled={false} />
}

export function Skyline() {
  const far = useMemo(() => new ShapeGeometry(rects(FAR)), [])
  const near = useMemo(() => new ShapeGeometry(rects(NEAR)), [])
  const palms = useMemo(() => new ShapeGeometry(PALMS.flatMap(palm), 6), [])
  const farMat = useNightColor(palette.skylineFar, '#1A2A4C')
  const nearMat = useNightColor(palette.skylineNear, '#131F3A')
  const palmMat = useNightColor(palette.palm, '#0C1428')
  return (
    <group position={[WINDOW.centerX - 2.4, 0, 0]}>
      <Stars />
      <mesh geometry={far} material={farMat} position={[0, 0, LAYER_Z.far]} raycast={noRaycast} />
      <mesh geometry={near} material={nearMat} position={[0, 0, LAYER_Z.near]} raycast={noRaycast} />
      <CityLights />
      <mesh geometry={palms} material={palmMat} position={[0, 0, LAYER_Z.palms]} raycast={noRaycast} />
    </group>
  )
}

/** Side-on airliner silhouette, nose toward +x, about 0.45 units long. */
function planeShapes() {
  const body = new Shape()
  body.moveTo(-0.2, 0)
  body.lineTo(0.14, 0)
  body.quadraticCurveTo(0.21, 0.012, 0.14, 0.032)
  body.lineTo(-0.16, 0.032)
  body.lineTo(-0.2, 0.09) // tail fin
  body.lineTo(-0.23, 0.09)
  body.lineTo(-0.21, 0.02)
  body.closePath()
  const wing = new Shape()
  wing.moveTo(0.03, 0.012)
  wing.lineTo(-0.06, -0.05)
  wing.lineTo(-0.09, -0.05)
  wing.lineTo(-0.04, 0.012)
  wing.closePath()
  return [body, wing]
}

const PLANE_FIRST = 9 // seconds after the intro
const PLANE_PERIOD = 30
const PLANE_FLIGHT = 7

/** A small plane crossing the window every ~30 s, in the same inside-the-wall layer as the skyline. */
function Plane() {
  const ref = useRef<Mesh>(null)
  const geometry = useMemo(() => new ShapeGeometry(planeShapes(), 4), [])
  const x0 = WINDOW.centerX - WINDOW.width / 2 - 1
  const x1 = WINDOW.centerX + WINDOW.width / 2 + 1
  // Flies just behind the glass (in front of the palms), so the window frame
  // hides as little of it as possible; the path stays in the upper pane.
  const y = WINDOW.sill + 1.78
  const z = SKY_Z + 0.2
  useFrame(() => {
    const m = ref.current
    if (!m) return
    const s = cycle('plane', sinceIntro(), PLANE_FIRST, PLANE_PERIOD, PLANE_FLIGHT)
    m.visible = s >= 0
    if (s < 0) return
    const p = s / PLANE_FLIGHT
    m.position.set(x0 + (x1 - x0) * p, y + p * 0.1, z)
  })
  return (
    <mesh ref={ref} geometry={geometry} rotation={[0, 0, 0.03]} scale={1.6} visible={false} raycast={noRaycast}>
      <meshBasicMaterial color={palette.planeSilhouette} toneMapped={false} />
    </mesh>
  )
}

/** What you see through the window: the skyline and the occasional plane. */
export function WindowView() {
  return (
    <>
      <Skyline />
      <Plane />
    </>
  )
}
