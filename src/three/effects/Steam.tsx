import { useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { BufferAttribute, BufferGeometry } from 'three'
import type { V3 } from '../layout'
import { ambientOn } from '../motion'
import { softPointsMaterial } from './softPoints'

const COUNT = 14
const RISE = 0.55 // world units over a puff's life
const LIFE = 3.2 // seconds

/** Wisps of steam rising from a mug. Hidden under reduced motion. */
export function Steam({ position }: { position: V3 }) {
  const { geometry, material } = useMemo(() => {
    const g = new BufferGeometry()
    g.setAttribute('position', new BufferAttribute(new Float32Array(COUNT * 3), 3))
    g.setAttribute('aSize', new BufferAttribute(new Float32Array(COUNT), 1))
    g.setAttribute('aAlpha', new BufferAttribute(new Float32Array(COUNT), 1))
    return { geometry: g, material: softPointsMaterial('#FFFFFF') }
  }, [])

  useFrame(({ clock, camera, gl }) => {
    material.uniforms.uScale!.value = camera.zoom * gl.getPixelRatio()
    const pos = geometry.getAttribute('position') as BufferAttribute
    const size = geometry.getAttribute('aSize') as BufferAttribute
    const alpha = geometry.getAttribute('aAlpha') as BufferAttribute
    const on = ambientOn()
    const time = clock.elapsedTime
    for (let i = 0; i < COUNT; i++) {
      const life = (time / LIFE + i / COUNT) % 1
      const wobble = Math.sin(life * 5 + i * 2.1) * 0.035 * life
      pos.setXYZ(i, wobble, life * RISE, Math.cos(life * 4 + i) * 0.02 * life)
      size.setX(i, 0.07 + life * 0.16)
      alpha.setX(i, on ? Math.sin(life * Math.PI) * 0.32 : 0)
    }
    pos.needsUpdate = true
    size.needsUpdate = true
    alpha.needsUpdate = true
  })

  return (
    <points geometry={geometry} material={material} position={position} frustumCulled={false} raycast={() => null} />
  )
}
