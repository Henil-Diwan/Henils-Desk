import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Color, Matrix4, MeshStandardMaterial, Object3D, Quaternion, Vector3, type InstancedMesh } from 'three'
import { registerActivation } from '../interaction/activation'
import { ActiveOutline, Interactive } from '../interaction/Interactive'
import { PLACE } from '../layout'
import { ambientOn, easeInOut, introElapsed } from '../motion'
import { palette } from '../palette'
import { box, rbox } from './geo'

const CUBIE = 0.13
const STEP = 0.134
const STICKER = 0.104

// Visible faces (+x, +y, +z) get the brand colors; UCLA gold on +x.
const FACE_COLORS: Record<string, string> = {
  '+x': palette.gold,
  '-x': '#3BAA6A',
  '+y': '#F5F7FA',
  '-y': '#F28C38',
  '+z': palette.accent,
  '-z': '#E0524F',
}

/** Logical cubie coordinates (-1..1 on each axis) in the solved state, center excluded. */
export const CUBIES: [number, number, number][] = []
for (let x = -1; x <= 1; x++)
  for (let y = -1; y <= 1; y++)
    for (let z = -1; z <= 1; z++) if (x || y || z) CUBIES.push([x, y, z])

/** Each sticker belongs to a cubie and keeps a fixed transform relative to it. */
const STICKERS = CUBIES.flatMap((c, cubie) =>
  ([0, 1, 2] as const)
    .filter((axis) => c[axis] !== 0)
    .map((axis) => {
      const sign = c[axis] as 1 | -1
      const o = new Object3D()
      o.position.setComponent(axis, (CUBIE / 2 + 0.002) * sign)
      if (axis === 0) o.rotation.set(0, Math.PI / 2, 0)
      if (axis === 1) o.rotation.set(Math.PI / 2, 0, 0)
      o.updateMatrix()
      return { cubie, local: o.matrix.clone(), color: FACE_COLORS[`${sign > 0 ? '+' : '-'}${'xyz'[axis]}`]! }
    }),
)

interface Move {
  axis: 0 | 1 | 2
  layer: -1 | 0 | 1
  dir: 1 | -1
}

const AXES = [new Vector3(1, 0, 0), new Vector3(0, 1, 0), new Vector3(0, 0, 1)]
const inverse = (m: Move): Move => ({ ...m, dir: (m.dir * -1) as 1 | -1 })

function randomMove(prev?: Move): Move {
  let axis: Move['axis']
  do axis = Math.floor(Math.random() * 3) as Move['axis']
  while (prev && axis === prev.axis)
  const layers = [-1, 1] as const // outer layers read best
  return { axis, layer: layers[Math.floor(Math.random() * 2)]!, dir: Math.random() < 0.5 ? 1 : -1 }
}

const AMBIENT_TURN = 0.45 // seconds per ambient quarter turn
const AMBIENT_GAP = 3.5 // seconds between ambient turns
const AMBIENT_DEPTH = 3 // turns before it undoes them back to solved
const SCRAMBLE_TURNS = 8
const SCRAMBLE_TURN = 0.08
const SOLVE_TURN = 0.11

export function RubiksCube() {
  const cubies = useRef<InstancedMesh>(null)
  const stickers = useRef<InstancedMesh>(null)
  const cubieGeo = useMemo(() => rbox(CUBIE, CUBIE, CUBIE, 0.018, 2), [])
  const stickerGeo = useMemo(() => box(STICKER, STICKER, 0.008), [])
  const cubieMat = useMemo(() => new MeshStandardMaterial({ color: '#1B1E26', roughness: 0.6 }), [])
  const stickerMat = useMemo(() => new MeshStandardMaterial({ roughness: 0.45 }), [])

  // Live puzzle state: each cubie's integer position and orientation.
  const state = useRef(CUBIES.map((c) => ({ pos: new Vector3(...c), quat: new Quaternion() })))
  const queue = useRef<{ move: Move; duration: number }[]>([])
  const current = useRef<{ move: Move; duration: number; start: number } | null>(null)
  const history = useRef<Move[]>([]) // moves away from solved, for undo/solve
  const ambient = useRef({ nextAt: 4, undoing: false })
  const onSolved = useRef<(() => void) | null>(null)

  const tmp = useMemo(
    () => ({ m: new Matrix4(), q: new Quaternion(), r: new Quaternion(), p: new Vector3(), s: new Vector3(1, 1, 1) }),
    [],
  )

  /** Write instance matrices; `turn` rotates the moving layer by `angle` on top of the stored state. */
  const writeMatrices = (turn?: Move, angle = 0) => {
    const cm = cubies.current
    const sm = stickers.current
    if (!cm || !sm) return
    const cubieMatrices: Matrix4[] = []
    state.current.forEach((c, i) => {
      tmp.p.copy(c.pos)
      tmp.q.copy(c.quat)
      if (turn && Math.round(c.pos.getComponent(turn.axis)) === turn.layer) {
        tmp.r.setFromAxisAngle(AXES[turn.axis]!, angle)
        tmp.p.applyQuaternion(tmp.r)
        tmp.q.premultiply(tmp.r)
      }
      tmp.m.compose(tmp.p.multiplyScalar(STEP), tmp.q, tmp.s)
      cm.setMatrixAt(i, tmp.m)
      cubieMatrices[i] = tmp.m.clone()
    })
    STICKERS.forEach((st, i) => {
      sm.setMatrixAt(i, tmp.m.multiplyMatrices(cubieMatrices[st.cubie]!, st.local))
    })
    cm.instanceMatrix.needsUpdate = true
    sm.instanceMatrix.needsUpdate = true
  }

  /** Commit a finished quarter turn to the state. */
  const bake = (m: Move) => {
    tmp.r.setFromAxisAngle(AXES[m.axis]!, (m.dir * Math.PI) / 2)
    for (const c of state.current) {
      if (Math.round(c.pos.getComponent(m.axis)) !== m.layer) continue
      c.pos.applyQuaternion(tmp.r).round()
      c.quat.premultiply(tmp.r).normalize()
    }
  }

  useLayoutEffect(() => {
    const sm = stickers.current
    if (!sm) return
    const color = new Color()
    STICKERS.forEach((st, i) => sm.setColorAt(i, color.set(st.color)))
    if (sm.instanceColor) sm.instanceColor.needsUpdate = true
    writeMatrices()
  }, [])

  // Click: scramble fast, solve, then open the Interests card.
  useEffect(
    () =>
      registerActivation('cube', (open) => {
        if (onSolved.current) return // already solving
        let prev = history.current[history.current.length - 1]
        const scramble: Move[] = []
        for (let i = 0; i < SCRAMBLE_TURNS; i++) scramble.push((prev = randomMove(prev)))
        // Undo everything: the pending queue, the scramble, then the ambient history.
        const pending = queue.current.map((q) => q.move)
        const inFlight = current.current ? [current.current.move] : []
        const all = [...history.current, ...inFlight, ...pending, ...scramble]
        queue.current = [
          ...pending.map((move) => ({ move, duration: SCRAMBLE_TURN })),
          ...scramble.map((move) => ({ move, duration: SCRAMBLE_TURN })),
          ...all.reverse().map((m) => ({ move: inverse(m), duration: SOLVE_TURN })),
        ]
        history.current = []
        ambient.current = { nextAt: Infinity, undoing: false }
        onSolved.current = open
      }),
    [],
  )

  useFrame(({ clock }) => {
    const now = clock.elapsedTime
    let cur = current.current

    // Ambient routine: a few turns, then undo them so the cube returns to solved.
    if (!cur && queue.current.length === 0 && !onSolved.current && ambientOn() && introElapsed() === Infinity) {
      const a = ambient.current
      if (a.nextAt === Infinity) a.nextAt = now + AMBIENT_GAP
      if (now >= a.nextAt) {
        if (!a.undoing && history.current.length < AMBIENT_DEPTH) {
          const move = randomMove(history.current[history.current.length - 1])
          history.current.push(move)
          queue.current.push({ move, duration: AMBIENT_TURN })
        } else {
          a.undoing = history.current.length > 1
          const last = history.current.pop()
          if (last) queue.current.push({ move: inverse(last), duration: AMBIENT_TURN })
        }
        a.nextAt = now + AMBIENT_GAP
      }
    }

    if (!cur && queue.current.length) {
      const next = queue.current.shift()!
      cur = current.current = { ...next, start: now }
    }
    if (!cur) {
      if (onSolved.current) {
        const open = onSolved.current
        onSolved.current = null
        ambient.current = { nextAt: Infinity, undoing: false }
        open()
      }
      return
    }

    const p = Math.min(1, (now - cur.start) / cur.duration)
    if (p < 1) {
      writeMatrices(cur.move, ((cur.move.dir * Math.PI) / 2) * easeInOut(p))
    } else {
      bake(cur.move)
      current.current = null
      writeMatrices()
    }
  })

  const half = STEP + CUBIE / 2
  return (
    <Interactive id="cube" position={PLACE.cube.p} rotation={[0, PLACE.cube.r, 0]} shadow={{ width: half * 2, depth: half * 2 }}>
      <group position={[0, half, 0]}>
        <instancedMesh ref={cubies} args={[cubieGeo, cubieMat, CUBIES.length]} castShadow receiveShadow frustumCulled={false}>
          <ActiveOutline />
        </instancedMesh>
        <instancedMesh ref={stickers} args={[stickerGeo, stickerMat, STICKERS.length]} frustumCulled={false} />
      </group>
    </Interactive>
  )
}
