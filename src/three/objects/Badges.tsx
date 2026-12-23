import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Group } from 'three'
import { experience, type Experience } from '../../data/resume'
import { Body, useModel } from '../Body'
import { FONT, fitText, roundRect } from '../canvasTexture'
import { Interactive, LIFT } from '../interaction/Interactive'
import { MONITOR_CORNER, type V3 } from '../layout'
import { ambientOn } from '../motion'
import { palette } from '../palette'
import { box, rbox, tube } from './geo'
import { Decal, useCanvasTexture } from './Decal'

const CARD_W = 0.3
const CARD_H = 0.42
const STRAP_COLORS = [palette.accent, '#5FA8A0']

/** Per-badge offset from the hook so the two hang side by side, one a little lower. */
const HANG: { dx: number; dz: number; drop: number }[] = [
  { dx: 0.1, dz: 0.06, drop: 0.78 },
  { dx: 0.26, dz: 0.16, drop: 0.92 },
]

function Badge({ job, index }: { job: Experience; index: number }) {
  const { dx, dz, drop } = HANG[index % HANG.length]!
  const strap = STRAP_COLORS[index % STRAP_COLORS.length]!
  const clip: V3 = [dx, -drop, dz]

  const body = useModel(() => [
    // Strap: over the monitor corner, down to the clip.
    {
      g: tube([[-0.05, 0.02, -0.07], [0.0, 0.05, 0.0], [dx * 0.6, -drop * 0.45, dz * 0.7], clip], 0.012),
      c: strap,
    },
    { g: rbox(0.05, 0.06, 0.02, 0.01), c: palette.silver, p: [clip[0], clip[1] - 0.02, clip[2]] },
    { g: rbox(CARD_W, CARD_H, 0.018, 0.025, 2), c: '#FFFFFF', p: [clip[0], clip[1] - 0.05 - CARD_H / 2, clip[2]] },
    { g: box(0.08, 0.016, 0.02), c: '#D5DBE4', p: [clip[0], clip[1] - 0.08, clip[2] + 0.001] },
  ], [index])

  const { texture } = useCanvasTexture(
    180,
    252,
    (ctx, w, h) => {
      ctx.fillStyle = '#FFFFFF'
      ctx.fillRect(0, 0, w, h)
      ctx.fillStyle = strap
      ctx.fillRect(0, 0, w, 62)
      ctx.fillStyle = '#FFFFFF'
      ctx.textAlign = 'center'
      fitText(ctx, job.shortName, w - 24, 28, (px) => FONT.sans(700, px))
      ctx.fillText(job.shortName, w / 2, 42)
      // Photo square
      ctx.fillStyle = '#E3EEF7'
      roundRect(ctx, w / 2 - 34, 80, 68, 68, 10)
      ctx.fill()
      ctx.fillStyle = palette.accent
      ctx.font = FONT.sans(700, 26)
      ctx.fillText('HD', w / 2, 124)
      ctx.fillStyle = palette.ink
      ctx.font = FONT.sans(600, 15)
      ctx.fillText('Henil Diwan', w / 2, 176)
      ctx.fillStyle = '#64748B'
      fitText(ctx, job.role, w - 20, 12, (px) => FONT.sans(400, px))
      ctx.fillText(job.role, w / 2, 196)
      // Barcode
      ctx.fillStyle = palette.ink
      for (let i = 0; i < 30; i++) {
        const bw = (i * 7) % 3 === 0 ? 3 : 1.5
        ctx.fillRect(36 + i * 3.6, 214, bw, 22)
      }
    },
    [job.id],
  )

  // Gentle sway about the hook (the Interactive origin), each badge out of phase.
  const sway = useRef<Group>(null)
  useFrame(({ clock }) => {
    const g = sway.current
    if (!g) return
    const t = ambientOn() ? clock.elapsedTime : 0
    g.rotation.z = Math.sin(t * 2 * Math.PI * 0.35 + index * 1.7) * 0.05
    g.rotation.x = Math.sin(t * 2 * Math.PI * 0.27 + index * 0.9) * 0.03
  })

  return (
    <Interactive id={`badge-${job.id}`} position={MONITOR_CORNER} lift={LIFT.backWall}>
      <group ref={sway}>
        <Body geometry={body} outline />
        <Decal
          texture={texture}
          size={[CARD_W - 0.03, CARD_H - 0.03]}
          position={[clip[0], clip[1] - 0.05 - CARD_H / 2, clip[2] + 0.0095]}
        />
      </group>
    </Interactive>
  )
}

/** Lanyard badges hanging from the monitor's top corner. */
export function Badges() {
  return (
    <>
      {experience.map((job, i) => (
        <Badge key={job.id} job={job} index={i} />
      ))}
    </>
  )
}
