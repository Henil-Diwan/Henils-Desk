// Where everything sits. Objects, camera focus points and hover labels all read from here.
// Scale: 1 unit ≈ 0.4 m. Floor top is y = 0; back wall face z = BACK_WALL_Z; side wall face x = SIDE_WALL_X.
import { publications } from '../data/resume'
import { BACK_WALL_Z, HALF_W, SIDE_WALL_X, WINDOW } from './dims'

export type V3 = [number, number, number]

// Positions are offsets from the wall faces, so they follow the room's size.
const SX = SIDE_WALL_X
const BZ = BACK_WALL_Z

export const DESK = {
  x0: SX + 0.85,
  x1: SX + 7.85,
  depth: 2.0,
  top: 1.9, // y of the desk surface
  thickness: 0.14,
} as const
export const DESK_CENTER_X = (DESK.x0 + DESK.x1) / 2
export const DESK_FRONT_Z = BACK_WALL_Z + DESK.depth
export const DESK_CENTER_Z = BACK_WALL_Z + DESK.depth / 2

const T = DESK.top

/** Placement of each object's origin (its base, or its back for wall items). */
export const PLACE = {
  // Desk, left to right
  lamp: { p: [SX + 1.3, T, BZ + 0.45] as V3, r: 0.5 },
  notebook: { p: [SX + 2.1, T, BZ + 1.45] as V3, r: 0.12 },
  scores: { p: [SX + 1.12, T, BZ + 1.42] as V3, r: 0.55 },
  monitor: { p: [SX + 3.35, T, BZ + 0.45] as V3, r: 0.08 },
  mug: { p: [SX + 4.7, T, BZ + 1.6] as V3, r: 0 },
  laptop: { p: [SX + 5.9, T, BZ + 1.15] as V3, r: -0.18 },
  phone: { p: [SX + 7.05, T, BZ + 1.55] as V3, r: 0.38 },
  cube: { p: [SX + 7.1, T, BZ + 0.65] as V3, r: 0.3 },
  speaker: { p: [SX + 7.6, T, BZ + 0.4] as V3, r: -0.2 },
  // Back wall
  diplomaVit: { p: [SX + 1.3, 4.35, BZ] as V3 },
  diplomaIitm: { p: [SX + 2.6, 4.6, BZ] as V3 },
  pennant: { p: [SX + 3.95, 4.45, BZ] as V3 },
  clock: { p: [SX + 4.15, 5.6, BZ] as V3 },
  // Side wall (objects extend toward +x)
  shelf: { p: [SX, 4.3, BZ + 2.0] as V3, length: 2.7 },
  pinboard: { p: [SX, 3.15, BZ + 4.55] as V3, w: 2.5, h: 1.7 },
  karate: { p: [SX, 4.05, BZ + 6.3] as V3 },
  // Floor
  rug: { p: [SX + 3.95, 0, BZ + 3.4] as V3 },
  chair: { p: [SX + 3.75, 0, BZ + 3.1] as V3, r: 0.55 },
  plant: { p: [HALF_W - 0.65, 0, BZ + 0.8] as V3 },
} as const

/** Monitor dimensions shared by the monitor and the lanyards hanging from it. */
export const MONITOR = { w: 1.9, h: 1.12, neck: 0.42, depth: 0.08 } as const
export const MONITOR_CORNER: V3 = [
  PLACE.monitor.p[0] + MONITOR.w / 2 - 0.04,
  T + MONITOR.neck + MONITOR.h,
  PLACE.monitor.p[2] + 0.05,
]

/** Shelf contents in order from the back (−z) to the front, with z centers along the shelf. */
type ShelfSpec =
  | { kind: 'filler'; width: number; height: number; color: string }
  | { kind: 'pub'; width: number; height: number; index: number }
  | { kind: 'rocket'; width: number; height: number }
export type ShelfItem = ShelfSpec & { z: number }

const FILLER_COLORS = ['#D8DEE8', '#C9D3E2', '#E6DCCB', '#B9C4D6', '#DCE3EC', '#CFC6B5']

export const SHELF_ITEMS: ShelfItem[] = (() => {
  const specs: ShelfSpec[] = []
  let f = 0
  const filler = (width: number, height: number): ShelfSpec => ({
    kind: 'filler',
    width,
    height,
    color: FILLER_COLORS[f++ % FILLER_COLORS.length]!,
  })
  const pubs = publications.slice(0, 3)
  specs.push(filler(0.13, 0.62), filler(0.15, 0.7))
  pubs.forEach((_, i) => {
    specs.push({ kind: 'pub', width: 0.2, height: 0.95, index: i })
    if (i === 0) specs.push({ kind: 'rocket', width: 0.34, height: 0.8 }) // beside the spacecraft paper
    else specs.push(filler(0.12, 0.66), filler(0.14, 0.58), filler(0.12, 0.72))
  })
  specs.push(filler(0.13, 0.64))
  const gap = 0.025
  const total = specs.reduce((s, b) => s + b.width + gap, 0) - gap
  let z = PLACE.shelf.p[2] - total / 2
  return specs.map((b) => {
    const item: ShelfItem = { ...b, z: z + b.width / 2 }
    z += b.width + gap
    return item
  })
})()

/** Where the pinned sticky notes (Skills) sit on the pinboard, in board-local (z, y). */
export const STICKY_NOTES: { z: number; y: number; r: number }[] = [
  { z: 0.62, y: 0.32, r: 0.06 },
  { z: 0.88, y: -0.33, r: -0.05 },
  { z: 0.3, y: -0.38, r: 0.04 },
]

export interface Anchor {
  /** World point the camera centers on when the object is selected. */
  focus: V3
  /** World point the hover label sits above. */
  label: V3
  /** Zoom relative to the fitted room view. */
  zoom: number
}

const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
const SHELF_X = SIDE_WALL_X + 0.28

export const ANCHORS: Record<string, Anchor> = {
  laptop: { focus: add(PLACE.laptop.p, [0, 0.4, 0]), label: add(PLACE.laptop.p, [0, 1.05, -0.2]), zoom: 2.5 },
  monitor: {
    focus: add(PLACE.monitor.p, [0, MONITOR.neck + MONITOR.h / 2, 0]),
    label: add(PLACE.monitor.p, [0, MONITOR.neck + MONITOR.h + 0.15, 0]),
    zoom: 2.3,
  },
  'badge-digipro': { focus: add(MONITOR_CORNER, [0.15, -0.7, 0.1]), label: add(MONITOR_CORNER, [0.12, -0.55, 0.12]), zoom: 2.7 },
  'badge-moodale': { focus: add(MONITOR_CORNER, [0.3, -0.7, 0.2]), label: add(MONITOR_CORNER, [0.3, -0.62, 0.22]), zoom: 2.7 },
  'edu-vit': { focus: PLACE.diplomaVit.p, label: add(PLACE.diplomaVit.p, [0, 0.55, 0.1]), zoom: 2.4 },
  'edu-iitm': { focus: PLACE.diplomaIitm.p, label: add(PLACE.diplomaIitm.p, [0, 0.55, 0.1]), zoom: 2.4 },
  'edu-ucla': { focus: PLACE.pennant.p, label: add(PLACE.pennant.p, [0, 0.5, 0.1]), zoom: 2.4 },
  certs: {
    focus: PLACE.pinboard.p,
    label: add(PLACE.pinboard.p, [0.1, PLACE.pinboard.h / 2 + 0.2, 0]),
    zoom: 2.2,
  },
  skills: {
    focus: add(PLACE.pinboard.p, [0.05, 0, STICKY_NOTES[0]!.z]),
    label: add(PLACE.pinboard.p, [0.1, STICKY_NOTES[0]!.y + 0.35, STICKY_NOTES[0]!.z]),
    zoom: 2.6,
  },
  phone: { focus: PLACE.phone.p, label: add(PLACE.phone.p, [0, 0.3, 0]), zoom: 2.8 },
  cube: { focus: add(PLACE.cube.p, [0, 0.2, 0]), label: add(PLACE.cube.p, [0, 0.6, 0]), zoom: 2.8 },
  karate: { focus: add(PLACE.karate.p, [0.1, -0.5, 0.2]), label: add(PLACE.karate.p, [0.15, 0.3, 0.2]), zoom: 2.5 },
  notebook: { focus: PLACE.notebook.p, label: add(PLACE.notebook.p, [0, 0.3, 0]), zoom: 2.7 },
  scores: { focus: add(PLACE.scores.p, [0, 0.28, 0]), label: add(PLACE.scores.p, [0, 0.78, 0]), zoom: 3.6 },
  window: {
    focus: [WINDOW.centerX, WINDOW.sill + WINDOW.height / 2, BACK_WALL_Z],
    label: [WINDOW.centerX, WINDOW.sill + WINDOW.height + 0.3, BACK_WALL_Z],
    zoom: 2.0,
  },
}

for (const item of SHELF_ITEMS) {
  if (item.kind !== 'pub') continue
  const pub = publications[item.index]
  if (!pub) continue
  const base: V3 = [SHELF_X, PLACE.shelf.p[1], item.z]
  ANCHORS[`pub-${pub.id}`] = {
    focus: add(base, [0, 0.45, 0]),
    label: add(base, [0.1, item.height + 0.2, 0]),
    zoom: 2.6,
  }
}
