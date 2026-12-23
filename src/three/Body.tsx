import { useMemo, type DependencyList } from 'react'
import type { BufferGeometry } from 'three'
import { ActiveOutline } from './interaction/Interactive'
import { bodyMaterial } from './materials'
import { mergePieces, type Piece } from './merge'
import type { V3 } from './layout'

/** Builds a merged, vertex-colored geometry once. */
export function useModel(build: () => Piece[], deps: DependencyList = []) {
  return useMemo(() => mergePieces(build()), deps)
}

interface Props {
  geometry: BufferGeometry
  position?: V3
  rotation?: V3
  /** Draw the accent outline when the parent Interactive is active. */
  outline?: boolean
  castShadow?: boolean
}

/** One merged model in a single draw call. */
export function Body({ geometry, position, rotation, outline = false, castShadow = true }: Props) {
  return (
    <mesh
      geometry={geometry}
      material={bodyMaterial}
      position={position}
      rotation={rotation}
      castShadow={castShadow}
      receiveShadow
    >
      {outline && <ActiveOutline />}
    </mesh>
  )
}
