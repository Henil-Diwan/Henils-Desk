import { forwardRef, useEffect, useMemo, type ReactNode } from 'react'
import type { BufferGeometry, Mesh, Texture } from 'three'
import { makeCanvasTexture, type Draw } from '../canvasTexture'
import type { V3 } from '../layout'
import { printMaterial, screenMaterial } from '../materials'

/** A canvas texture for the lifetime of a component. Size in canvas pixels. */
export function useCanvasTexture(width: number, height: number, draw: Draw, deps: unknown[] = []) {
  const tex = useMemo(() => makeCanvasTexture(width, height, draw), deps)
  useEffect(() => () => tex.texture.dispose(), [tex])
  return tex
}

interface Props {
  texture: Texture
  /** Plane size in world units, unless `geometry` is given. */
  size?: [number, number]
  geometry?: BufferGeometry
  position?: V3
  rotation?: V3
  /** Unlit (screens) instead of lit paper. */
  screen?: boolean
  transparent?: boolean
  children?: ReactNode
}

/** A flat printed or glowing surface: paper, labels, spines, screens. The ref is the mesh (screens fade via its material color). */
export const Decal = forwardRef<Mesh, Props>(function Decal(
  { texture, size, geometry, position, rotation, screen, transparent, children },
  ref,
) {
  const material = useMemo(
    () => (screen ? screenMaterial(texture) : printMaterial(texture, transparent)),
    [texture, screen, transparent],
  )
  useEffect(() => () => material.dispose(), [material])
  return (
    <mesh ref={ref} position={position} rotation={rotation} material={material} geometry={geometry} receiveShadow={!screen}>
      {!geometry && size && <planeGeometry args={size} />}
      {children}
    </mesh>
  )
})
