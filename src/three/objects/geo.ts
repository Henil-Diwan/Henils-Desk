// Small geometry shorthands for building models from primitives.
import {
  BoxGeometry,
  CatmullRomCurve3,
  CylinderGeometry,
  ExtrudeGeometry,
  LatheGeometry,
  Shape,
  SphereGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import type { V3 } from '../layout'

export const box = (w: number, h: number, d: number) => new BoxGeometry(w, h, d)

/** Rounded box; radius is clamped so thin slabs stay valid. */
export const rbox = (w: number, h: number, d: number, r = 0.03, segments = 2) =>
  new RoundedBoxGeometry(w, h, d, segments, Math.min(r, w / 2, h / 2, d / 2) * 0.999)

export const cyl = (rTop: number, rBottom: number, h: number, segments = 24) =>
  new CylinderGeometry(rTop, rBottom, h, segments)

export const sphere = (r: number, w = 16, h = 12) => new SphereGeometry(r, w, h)

export const torus = (r: number, tube: number, arc = Math.PI * 2, radial = 8, tubular = 24) =>
  new TorusGeometry(r, tube, radial, tubular, arc)

/** Lathe from [radius, y] pairs, bottom to top. */
export const lathe = (pts: [number, number][], segments = 28) =>
  new LatheGeometry(
    pts.map(([x, y]) => new Vector2(x, y)),
    segments,
  )

export const tube = (points: V3[], radius: number, segments = 24) =>
  new TubeGeometry(new CatmullRomCurve3(points.map((p) => new Vector3(...p))), segments, radius, 6)

/** Flat slab with rounded corners in plan (rugs, coasters). Top face at y = height. */
export function roundedSlab(w: number, d: number, height: number, r: number) {
  const s = new Shape()
  const x = -w / 2
  const y = -d / 2
  s.moveTo(x + r, y)
  s.lineTo(x + w - r, y)
  s.quadraticCurveTo(x + w, y, x + w, y + r)
  s.lineTo(x + w, y + d - r)
  s.quadraticCurveTo(x + w, y + d, x + w - r, y + d)
  s.lineTo(x + r, y + d)
  s.quadraticCurveTo(x, y + d, x, y + d - r)
  s.lineTo(x, y + r)
  s.quadraticCurveTo(x, y, x + r, y)
  const g = new ExtrudeGeometry(s, { depth: height, bevelEnabled: false, curveSegments: 6 })
  g.rotateX(-Math.PI / 2) // extrude along +y
  return g
}
