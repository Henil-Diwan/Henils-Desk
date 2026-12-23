import {
  BufferAttribute,
  BufferGeometry,
  Color,
  Euler,
  Matrix4,
  Quaternion,
  Vector3,
} from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

type V3 = readonly [number, number, number]

/** One primitive in a model: geometry, its color, and where it sits. */
export interface Piece {
  g: BufferGeometry
  c: string
  p?: V3
  r?: V3
  s?: V3 | number
}

const m = new Matrix4()
const q = new Quaternion()
const e = new Euler()
const pos = new Vector3()
const scl = new Vector3()
const col = new Color()

/**
 * Merges pieces into one geometry with per-vertex colors, so a whole model
 * renders in one draw call with the shared vertex-color material.
 * Input geometries are consumed (disposed).
 */
export function mergePieces(pieces: Piece[]): BufferGeometry {
  const parts = pieces.map(({ g, c, p = [0, 0, 0], r = [0, 0, 0], s = 1 }) => {
    // Normalise to non-indexed position + normal so any primitive mixes with any other.
    const src = g.index ? g.toNonIndexed() : g.clone()
    for (const name of Object.keys(src.attributes)) {
      if (name !== 'position' && name !== 'normal') src.deleteAttribute(name)
    }
    if (!src.getAttribute('normal')) src.computeVertexNormals()
    src.clearGroups()
    const sv = typeof s === 'number' ? scl.set(s, s, s) : scl.set(s[0], s[1], s[2])
    m.compose(pos.set(p[0], p[1], p[2]), q.setFromEuler(e.set(r[0], r[1], r[2])), sv)
    src.applyMatrix4(m)

    col.set(c)
    const n = src.getAttribute('position').count
    const colors = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) {
      colors[i * 3] = col.r
      colors[i * 3 + 1] = col.g
      colors[i * 3 + 2] = col.b
    }
    src.setAttribute('color', new BufferAttribute(colors, 3))
    g.dispose()
    return src
  })
  const merged = mergeGeometries(parts)
  parts.forEach((p) => p.dispose())
  if (!merged) throw new Error('mergePieces: incompatible geometries')
  merged.computeBoundingSphere()
  return merged
}
