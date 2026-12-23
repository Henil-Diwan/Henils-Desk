import { useMemo } from 'react'
import { BoxGeometry, ExtrudeGeometry, MeshStandardMaterial, Path, Shape } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { BACK_WALL_Z, HALF_D, HALF_W, ROOM, SIDE_WALL_X, WINDOW } from '../dims'
import { mergePieces } from '../merge'
import { palette } from '../palette'

const wallMaterial = new MeshStandardMaterial({ vertexColors: true, roughness: 0.95 })

const T = ROOM.wallThickness
const H = ROOM.wallHeight
const BASEBOARD_H = 0.28
const BASEBOARD_D = 0.06

/**
 * Back wall (−z) with a window opening, and side wall (−x).
 * Walls receive shadows but never cast them, so the key light can sit anywhere.
 */
export function Walls() {
  const backWall = useMemo(() => {
    // Drawn in XY, extruded along +z by the wall thickness.
    const s = new Shape()
    s.moveTo(SIDE_WALL_X, 0)
    s.lineTo(HALF_W, 0)
    s.lineTo(HALF_W, H)
    s.lineTo(SIDE_WALL_X, H)
    s.closePath()
    const x0 = WINDOW.centerX - WINDOW.width / 2
    const x1 = WINDOW.centerX + WINDOW.width / 2
    const y0 = WINDOW.sill
    const y1 = WINDOW.sill + WINDOW.height
    const hole = new Path()
    hole.moveTo(x0, y0)
    hole.lineTo(x0, y1)
    hole.lineTo(x1, y1)
    hole.lineTo(x1, y0)
    hole.closePath()
    s.holes.push(hole)
    const g = new ExtrudeGeometry(s, { depth: T, bevelEnabled: false })
    g.translate(0, 0, -HALF_D)
    return g
  }, [])

  const sideWall = useMemo(() => {
    const x = -HALF_W + T / 2
    const cap = 0.004
    return mergePieces([
      { g: new BoxGeometry(T, H, ROOM.depth), c: palette.wallSide, p: [x, H / 2, 0] },
      { g: new BoxGeometry(T + cap, cap, ROOM.depth + cap), c: palette.wallCap, p: [x, H, 0] },
      { g: new BoxGeometry(T + cap, H + cap, cap), c: palette.wallCap, p: [x, H / 2, HALF_D] },
    ])
  }, [])

  const baseboards = useMemo(() => {
    const back = new BoxGeometry(HALF_W - SIDE_WALL_X, BASEBOARD_H, BASEBOARD_D)
    back.translate((SIDE_WALL_X + HALF_W) / 2, BASEBOARD_H / 2, BACK_WALL_Z + BASEBOARD_D / 2)
    const side = new BoxGeometry(BASEBOARD_D, BASEBOARD_H, HALF_D - BACK_WALL_Z)
    side.translate(SIDE_WALL_X + BASEBOARD_D / 2, BASEBOARD_H / 2, (BACK_WALL_Z + HALF_D) / 2)
    const merged = mergeGeometries([back, side])
    back.dispose()
    side.dispose()
    return merged
  }, [])

  return (
    <group>
      {/* ExtrudeGeometry groups: 0 = front/back faces, 1 = edges (top cap, sides, window reveal). */}
      <mesh geometry={backWall} receiveShadow>
        <meshStandardMaterial attach="material-0" color={palette.wallBack} roughness={0.95} />
        <meshStandardMaterial attach="material-1" color={palette.wallCap} roughness={0.95} />
      </mesh>

      {/* Side wall: one vertex-colored mesh (face + white cut-away caps) instead of a 6-material box. */}
      <mesh geometry={sideWall} material={wallMaterial} receiveShadow />

      <mesh geometry={baseboards} receiveShadow>
        <meshStandardMaterial color={palette.baseboard} roughness={0.9} />
      </mesh>
    </group>
  )
}
