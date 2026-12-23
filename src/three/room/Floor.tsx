import { useMemo } from 'react'
import { BoxGeometry } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { RoundedBox } from '@react-three/drei'
import { BACK_WALL_Z, HALF_D, HALF_W, ROOM, SIDE_WALL_X } from '../dims'
import { palette } from '../palette'

const PLANK = 0.9 // plank width along z

/** Oak floor plate on a darker slab, with plank seams merged into one mesh. */
export function Floor() {
  const seams = useMemo(() => {
    const parts: BoxGeometry[] = []
    const length = HALF_W - SIDE_WALL_X
    for (let z = BACK_WALL_Z + PLANK; z < HALF_D - 0.3; z += PLANK) {
      const g = new BoxGeometry(length - 0.2, 0.004, 0.025)
      g.translate((SIDE_WALL_X + HALF_W) / 2, 0.002, z)
      parts.push(g)
    }
    const merged = mergeGeometries(parts)
    parts.forEach((p) => p.dispose())
    return merged
  }, [])

  const plateY = -ROOM.floorThickness / 2
  const baseY = -ROOM.floorThickness - ROOM.baseThickness / 2 + 0.05

  return (
    <group>
      <RoundedBox
        args={[ROOM.width, ROOM.floorThickness, ROOM.depth]}
        radius={0.08}
        smoothness={3}
        position={[0, plateY, 0]}
        receiveShadow
      >
        <meshStandardMaterial color={palette.floor} roughness={0.85} />
      </RoundedBox>
      <RoundedBox
        args={[ROOM.width - 0.06, ROOM.baseThickness, ROOM.depth - 0.06]}
        radius={ROOM.cornerRadius}
        smoothness={3}
        position={[0, baseY, 0]}
      >
        <meshStandardMaterial color={palette.floorEdge} roughness={0.9} />
      </RoundedBox>
      <mesh geometry={seams} receiveShadow>
        <meshStandardMaterial color={palette.floorSeam} roughness={0.9} />
      </mesh>
    </group>
  )
}
