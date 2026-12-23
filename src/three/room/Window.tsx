import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { BoxGeometry, Color, Float32BufferAttribute, PlaneGeometry } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { HALF_D, ROOM, SKY_Z, WINDOW } from '../dims'
import { ActiveOutline, Interactive, LIFT } from '../interaction/Interactive'
import { palette } from '../palette'
import { night } from '../useNight'
import { WindowView } from './Skyline'

const T = ROOM.wallThickness
const noRaycast = () => null
// How far the sky extends past the opening, so angled views never reach its edge.
const SKY_MARGIN_X = 1.8
const SKY_MARGIN_Y = 1.6

/** Window (My journey): frame, sill, faint glass, skyline and a vertex-colored sky behind. */
export function Window() {
  const { centerX: cx, width: w, height: h, sill, frame: f } = WINDOW
  const cy = sill + h / 2
  const zMid = -HALF_D + T / 2

  const frameGeo = useMemo(() => {
    const depth = T + 0.06
    // [width, height, depth, x, y, z]
    const pieces: [number, number, number, number, number, number][] = [
      [w, f, depth, cx, sill + h - f / 2, zMid], // top
      [w, f, depth, cx, sill + f / 2, zMid], // bottom
      [f, h, depth, cx - w / 2 + f / 2, cy, zMid], // left
      [f, h, depth, cx + w / 2 - f / 2, cy, zMid], // right
      [f * 0.6, h - f * 2, depth * 0.6, cx, cy, zMid], // vertical mullion
      [w - f * 2, f * 0.6, depth * 0.6, cx, cy + h * 0.12, zMid], // horizontal mullion
      [w + 0.5, 0.1, 0.42, cx, sill - 0.02, -HALF_D + T + 0.12], // sill ledge
    ]
    const geos = pieces.map(([bw, bh, bd, x, y, z]) => {
      const g = new BoxGeometry(bw, bh, bd)
      g.translate(x, y, z)
      return g
    })
    const merged = mergeGeometries(geos)
    geos.forEach((g) => g.dispose())
    return merged
  }, [cx, cy, f, h, sill, w, zMid])

  // Vertex-colored gradient, blended between the day and night skies.
  const { skyGeo, dayColors, nightColors } = useMemo(() => {
    const g = new PlaneGeometry(w + SKY_MARGIN_X, h + SKY_MARGIN_Y, 1, 8)
    const pos = g.getAttribute('position')
    const half = (h + SKY_MARGIN_Y) / 2
    const gradient = (bottom: string, top: string) => {
      const b = new Color(bottom)
      const t = new Color(top)
      const out = new Float32Array(pos.count * 3)
      for (let i = 0; i < pos.count; i++) {
        const c = b.clone().lerp(t, (pos.getY(i) + half) / (half * 2))
        out.set([c.r, c.g, c.b], i * 3)
      }
      return out
    }
    const dayColors = gradient(palette.skyBottom, palette.skyTop)
    const nightColors = gradient(palette.nightSkyBottom, palette.nightSkyTop)
    g.setAttribute('color', new Float32BufferAttribute(dayColors.slice(), 3))
    return { skyGeo: g, dayColors, nightColors }
  }, [h, w])

  const shown = useRef(-1)
  useFrame(() => {
    const n = night.value
    if (Math.abs(n - shown.current) < 0.002) return
    shown.current = n
    const attr = skyGeo.getAttribute('color') as Float32BufferAttribute
    const arr = attr.array as Float32Array
    for (let i = 0; i < arr.length; i++) arr[i] = dayColors[i]! + (nightColors[i]! - dayColors[i]!) * n
    attr.needsUpdate = true
  })

  return (
    <Interactive id="window" lift={LIFT.none}>
      <mesh geometry={frameGeo} castShadow receiveShadow>
        <meshStandardMaterial color={palette.windowFrame} roughness={0.7} />
        <ActiveOutline />
      </mesh>
      {/* Glass: a faint tint so the opening reads as glazed. */}
      <mesh position={[cx, cy, -HALF_D + T - 0.03]}>
        <planeGeometry args={[w - f, h - f]} />
        <meshStandardMaterial
          color={palette.glass}
          transparent
          opacity={0.18}
          roughness={0.1}
          depthWrite={false}
        />
      </mesh>
      {/* Sky backdrop, unlit, behind the wall so only the window shows it.
          Not raycastable: it extends past the opening, and only the glass and
          frame should respond to the pointer. */}
      <mesh geometry={skyGeo} position={[cx, cy - 0.2, SKY_Z]} raycast={noRaycast}>
        <meshBasicMaterial vertexColors toneMapped={false} />
      </mesh>
      <WindowView />
    </Interactive>
  )
}
