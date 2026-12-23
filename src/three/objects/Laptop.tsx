import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Group, Mesh, MeshBasicMaterial } from 'three'
import { projects } from '../../data/resume'
import { Body, useModel } from '../Body'
import { FONT, fitText, roundRect, type Draw } from '../canvasTexture'
import { Interactive } from '../interaction/Interactive'
import { PLACE } from '../layout'
import { ambientOn, clamp01, easeOutBack, introElapsed } from '../motion'
import { screenLevel } from '../useNight'
import { palette } from '../palette'
import { box, rbox } from './geo'
import { Decal, useCanvasTexture } from './Decal'

const W = 1.3
const D = 0.9
const LID_H = 0.84
/** Lid angle from vertical when open. */
export const LID_OPEN = -0.3

/** Draws the 4×2 project grid; `highlight` is the tile in accent blue. */
export const drawProjectGrid =
  (highlight: number): Draw =>
  (ctx, w, h) => {
    ctx.fillStyle = '#F2F5FA'
    ctx.fillRect(0, 0, w, h)
    // Window chrome
    ctx.fillStyle = '#FFFFFF'
    ctx.fillRect(0, 0, w, 34)
    ;['#F26B6B', '#F5C451', '#5BC77B'].forEach((c, i) => {
      ctx.fillStyle = c
      ctx.beginPath()
      ctx.arc(20 + i * 18, 17, 5, 0, Math.PI * 2)
      ctx.fill()
    })
    ctx.fillStyle = palette.ink
    ctx.font = FONT.sans(600, 15)
    ctx.textAlign = 'center'
    ctx.fillText('Projects', w / 2, 23)

    const cols = 4
    const pad = 14
    const top = 48
    const tw = (w - pad * (cols + 1)) / cols
    const th = (h - top - pad * 3) / 2
    projects.slice(0, 8).forEach((p, i) => {
      const x = pad + (i % cols) * (tw + pad)
      const y = top + Math.floor(i / cols) * (th + pad)
      const on = i === highlight
      ctx.fillStyle = on ? palette.accent : '#FFFFFF'
      roundRect(ctx, x, y, tw, th, 10)
      ctx.fill()
      // Thumbnail block
      ctx.fillStyle = on ? 'rgba(255,255,255,0.22)' : '#E3EEF7'
      roundRect(ctx, x + 10, y + 10, tw - 20, th * 0.42, 6)
      ctx.fill()
      ctx.textAlign = 'left'
      ctx.fillStyle = on ? '#FFFFFF' : palette.ink
      fitText(ctx, p.name, tw - 20, 16, (px) => FONT.sans(600, px))
      ctx.fillText(p.name, x + 10, y + th * 0.42 + 32)
      ctx.fillStyle = on ? 'rgba(255,255,255,0.8)' : '#64748B'
      ctx.font = FONT.sans(400, 12)
      ctx.fillText(p.tech.slice(0, 2).join(' · '), x + 10, y + th * 0.42 + 50)
    })
  }

/** Closed: the lid lies on the keyboard (rotated forward 90°). */
const LID_CLOSED = Math.PI / 2 - 0.02
const TILE_PERIOD = 1.8 // seconds per highlighted project tile

const drawOff: Draw = (ctx, w, h) => {
  ctx.fillStyle = '#0B0F16'
  ctx.fillRect(0, 0, w, h)
}

export function Laptop() {
  const lidRef = useRef<Group>(null)
  const base = useModel(() => [
    { g: rbox(W, 0.05, D, 0.025, 3), c: palette.silver, p: [0, 0.025, 0] },
    { g: box(W - 0.14, 0.006, 0.42), c: palette.keyboard, p: [0, 0.052, -0.12] },
    { g: box(0.42, 0.004, 0.22), c: '#B4BCC8', p: [0, 0.051, 0.25] },
  ])
  const lid = useModel(() => [{ g: rbox(W, LID_H, 0.035, 0.025, 3), c: palette.silver, p: [0, LID_H / 2, 0] }])
  const { texture, redraw } = useCanvasTexture(512, 336, drawOff)
  const screen = useRef<Mesh>(null)
  const shown = useRef('')

  useFrame(({ clock }) => {
    // Lid opens during the intro (0.2–1.4 s), with a small settle at the end.
    const e = introElapsed()
    const p = e < 0 ? 0 : clamp01((e - 0.2) / 1.2)
    if (lidRef.current) lidRef.current.rotation.x = LID_CLOSED + (LID_OPEN - LID_CLOSED) * easeOutBack(p)
    ;(screen.current?.material as MeshBasicMaterial | undefined)?.color.setScalar(screenLevel())

    // Screen wakes once the lid is mostly open, then cycles the highlighted tile.
    let state = 'off'
    if (p > 0.6) {
      const tile = ambientOn() && p >= 1 ? Math.floor(clock.elapsedTime / TILE_PERIOD) % 8 : 0
      state = `tile-${tile}`
    }
    if (state !== shown.current) {
      shown.current = state
      redraw(state === 'off' ? drawOff : drawProjectGrid(Number(state.slice(5))))
    }
  })

  return (
    <Interactive
      id="laptop"
      position={PLACE.laptop.p}
      rotation={[0, PLACE.laptop.r, 0]}
      shadow={{ width: W, depth: D }}
    >
      <Body geometry={base} outline />
      {/* Hinge at the back edge of the base. */}
      <group ref={lidRef} position={[0, 0.05, -D / 2 + 0.02]} rotation={[LID_CLOSED, 0, 0]}>
        <Body geometry={lid} outline />
        <Decal ref={screen} texture={texture} screen size={[W - 0.1, LID_H - 0.1]} position={[0, LID_H / 2, 0.019]} />
      </group>
    </Interactive>
  )
}
