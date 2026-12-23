import { useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { AdditiveBlending, BufferAttribute, BufferGeometry, DoubleSide, MeshBasicMaterial, Vector3 } from 'three'
import { BACK_WALL_Z, WINDOW } from '../dims'
import { ambientOn } from '../motion'
import { night } from '../useNight'
import { softPointsMaterial } from './softPoints'

// Sunlight slanting in through the window: down, into the room, a little left.
const DIR = new Vector3(-0.2, -0.62, 1).normalize()
const LENGTH = 3.8
const SPREAD = 1.12 // the far end is slightly larger than the opening
const DUST = 60
const BEAM_OPACITY = 0.028 // two overlapping sides double it; keep it a hint of light
const noRaycast = () => null

function corners() {
  const f = WINDOW.frame
  const x0 = WINDOW.centerX - WINDOW.width / 2 + f
  const x1 = WINDOW.centerX + WINDOW.width / 2 - f
  const y0 = WINDOW.sill + f
  const y1 = WINDOW.sill + WINDOW.height - f
  const z = BACK_WALL_Z + 0.01
  const near = [new Vector3(x0, y0, z), new Vector3(x1, y0, z), new Vector3(x1, y1, z), new Vector3(x0, y1, z)]
  const center = new Vector3((x0 + x1) / 2, (y0 + y1) / 2, z)
  const far = near.map((p) => p.clone().sub(center).multiplyScalar(SPREAD).add(center).addScaledVector(DIR, LENGTH))
  return { near, far }
}

/** A faint shaft of window light with dust drifting in it. */
export function WindowLight() {
  const { near, far, beam, beamMat, dust, dustMat, seeds } = useMemo(() => {
    const { near, far } = corners()
    // Four open sides of the frustum. Additive blending, so a darker vertex
    // color simply adds less light: the shaft fades out away from the window.
    const positions: number[] = []
    const shades: number[] = []
    for (let i = 0; i < 4; i++) {
      const a = near[i]!
      const b = near[(i + 1) % 4]!
      const c = far[(i + 1) % 4]!
      const d = far[i]!
      const tri: [Vector3, number][] = [[a, 1], [b, 1], [c, 0], [a, 1], [c, 0], [d, 0]]
      for (const [p, k] of tri) {
        positions.push(p.x, p.y, p.z)
        shades.push(k, k * 0.96, k * 0.85)
      }
    }
    const beam = new BufferGeometry()
    beam.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3))
    beam.setAttribute('color', new BufferAttribute(new Float32Array(shades), 3))
    const beamMat = new MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: BEAM_OPACITY,
      blending: AdditiveBlending,
      depthWrite: false,
      side: DoubleSide,
      toneMapped: false,
    })

    const dust = new BufferGeometry()
    dust.setAttribute('position', new BufferAttribute(new Float32Array(DUST * 3), 3))
    dust.setAttribute('aSize', new BufferAttribute(new Float32Array(DUST).fill(0.035), 1))
    dust.setAttribute('aAlpha', new BufferAttribute(new Float32Array(DUST), 1))
    // Each mote lives at (u, v) across the beam and s along it, with its own twinkle phase.
    const seeds = Array.from({ length: DUST }, (_, i) => ({
      u: (i * 0.618) % 1,
      v: (i * 0.371 + 0.2) % 1,
      s: (i * 0.137) % 1,
      phase: i * 1.7,
    }))
    return { near, far, beam, beamMat, dust, dustMat: softPointsMaterial('#FFF3D6', true), seeds }
  }, [])

  const a = useMemo(() => new Vector3(), [])
  const b = useMemo(() => new Vector3(), [])
  const n = useMemo(() => new Vector3(), [])

  useFrame(({ clock, camera, gl }) => {
    dustMat.uniforms.uScale!.value = camera.zoom * gl.getPixelRatio()
    const on = ambientOn()
    const t = on ? clock.elapsedTime : 0
    // Sunlight: it fades out at night.
    const day = 1 - night.value
    beamMat.opacity = BEAM_OPACITY * day
    const pos = dust.getAttribute('position') as BufferAttribute
    const alpha = dust.getAttribute('aAlpha') as BufferAttribute
    for (let i = 0; i < DUST; i++) {
      const m = seeds[i]!
      const u = (m.u + Math.sin(t * 0.13 + m.phase) * 0.08 + 1) % 1
      const v = (m.v + t * 0.012 + Math.cos(t * 0.11 + m.phase) * 0.05 + 1) % 1
      const s = (m.s + t * 0.018) % 1
      // Bilinear point on the near and far rectangles, then along the beam.
      n.copy(near[0]!).lerp(near[1]!, u).lerp(b.copy(near[3]!).lerp(near[2]!, u), v)
      a.copy(far[0]!).lerp(far[1]!, u).lerp(b.copy(far[3]!).lerp(far[2]!, u), v)
      n.lerp(a, s)
      pos.setXYZ(i, n.x, n.y, n.z)
      const twinkle = 0.5 + 0.5 * Math.sin(t * 1.3 + m.phase * 3)
      alpha.setX(i, on ? (1 - s) * Math.min(1, s * 6) * twinkle * 0.55 * day : 0)
    }
    pos.needsUpdate = true
    alpha.needsUpdate = true
  })

  return (
    <group>
      <mesh geometry={beam} material={beamMat} raycast={noRaycast} renderOrder={2} />
      <points geometry={dust} material={dustMat} frustumCulled={false} raycast={noRaycast} renderOrder={3} />
    </group>
  )
}
