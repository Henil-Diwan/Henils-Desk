// Karate belt and medal (side wall), notebook set (desk), wall clock (decor).
import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Group } from 'three'
import { leadership } from '../../data/resume'
import { Body, useModel } from '../Body'
import { FONT } from '../canvasTexture'
import { Interactive, LIFT } from '../interaction/Interactive'
import { PLACE } from '../layout'
import { ambientOn, clamp01, easeOutBack } from '../motion'
import { palette } from '../palette'
import { box, cyl, rbox, torus } from './geo'
import { Decal, useCanvasTexture } from './Decal'

/** Black belt over a wall peg, gold medal on a second peg toward the front. */
export function Karate() {
  const MEDAL_X = -0.62 // board-local; world +z (toward the viewer)
  const body = useModel(() => [
    // Belt peg and fold
    { g: cyl(0.03, 0.03, 0.14, 12), c: palette.metal, p: [0, 0, 0.07], r: [Math.PI / 2, 0, 0] },
    { g: rbox(0.28, 0.1, 0.08, 0.03), c: palette.belt, p: [0, -0.02, 0.11] },
    { g: rbox(0.11, 1.0, 0.025, 0.01), c: palette.belt, p: [-0.07, -0.55, 0.1], r: [0, 0, 0.05] },
    { g: rbox(0.11, 1.15, 0.025, 0.01), c: palette.belt, p: [0.075, -0.63, 0.115], r: [0, 0, -0.04] },
    { g: rbox(0.17, 0.13, 0.06, 0.03), c: '#22252D', p: [0, -0.26, 0.13] },
    { g: box(0.08, 0.05, 0.006), c: palette.gold, p: [0.11, -1.08, 0.13], r: [0, 0, -0.04] },
    // Medal peg, ribbon and medal
    { g: cyl(0.025, 0.025, 0.1, 12), c: palette.metal, p: [MEDAL_X, 0.05, 0.05], r: [Math.PI / 2, 0, 0] },
    { g: box(0.05, 0.5, 0.006), c: palette.accent, p: [MEDAL_X - 0.04, -0.2, 0.08], r: [0, 0, -0.13] },
    { g: box(0.05, 0.5, 0.006), c: palette.accent, p: [MEDAL_X + 0.04, -0.2, 0.082], r: [0, 0, 0.13] },
    { g: cyl(0.13, 0.13, 0.03, 32), c: palette.gold, p: [MEDAL_X, -0.55, 0.08], r: [Math.PI / 2, 0, 0] },
    { g: cyl(0.09, 0.09, 0.036, 28), c: '#E8B900', p: [MEDAL_X, -0.55, 0.08], r: [Math.PI / 2, 0, 0] },
  ])
  return (
    <Interactive id="karate" position={PLACE.karate.p} rotation={[0, Math.PI / 2, 0]} lift={LIFT.backWall}>
      <group scale={1.3}>
        <Body geometry={body} outline castShadow={false} />
      </group>
    </Interactive>
  )
}

/** Open notebook with pen, Red Cross pin and festival wristband (Leadership). */
export function Notebook() {
  const body = useModel(() => [
    { g: rbox(1.0, 0.024, 0.68, 0.012), c: palette.metal, p: [0, 0.012, 0] },
    { g: rbox(0.47, 0.03, 0.62, 0.012), c: palette.paper, p: [-0.24, 0.04, 0] },
    { g: rbox(0.47, 0.03, 0.62, 0.012), c: palette.paper, p: [0.24, 0.04, 0] },
    // Pen lying across the right page
    { g: cyl(0.018, 0.018, 0.5, 12), c: palette.accent, p: [0.26, 0.075, 0.02], r: [0, 0.5, Math.PI / 2] },
    { g: cyl(0.001, 0.018, 0.05, 12), c: palette.silver, p: [0.47, 0.075, -0.1], r: [0, 0.5, -Math.PI / 2] },
    // Red Cross pin
    { g: cyl(0.075, 0.075, 0.02, 24), c: '#FFFFFF', p: [0.68, 0.01, -0.18] },
    { g: box(0.09, 0.01, 0.026), c: palette.red, p: [0.68, 0.024, -0.18] },
    { g: box(0.026, 0.01, 0.09), c: palette.red, p: [0.68, 0.024, -0.18] },
    // Festival wristband, lying flat
    { g: torus(0.1, 0.02, Math.PI * 2, 8, 28), c: '#F28C38', p: [0.72, 0.02, 0.16], r: [Math.PI / 2, 0, 0], s: [1, 1, 0.6] },
    { g: rbox(0.06, 0.03, 0.05, 0.01), c: palette.gold, p: [0.72, 0.03, 0.27] },
  ])
  const { texture } = useCanvasTexture(480, 316, (ctx, w, h) => {
    ctx.fillStyle = palette.paper
    ctx.fillRect(0, 0, w, h)
    ctx.strokeStyle = '#C9DAF0'
    ctx.lineWidth = 1.5
    for (let y = 46; y < h - 10; y += 22) {
      ctx.beginPath()
      ctx.moveTo(10, y)
      ctx.lineTo(w / 2 - 12, y)
      ctx.moveTo(w / 2 + 12, y)
      ctx.lineTo(w - 10, y)
      ctx.stroke()
    }
    // Center fold
    const g = ctx.createLinearGradient(w / 2 - 14, 0, w / 2 + 14, 0)
    g.addColorStop(0, 'rgba(0,0,0,0)')
    g.addColorStop(0.5, 'rgba(0,0,0,0.12)')
    g.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = g
    ctx.fillRect(w / 2 - 14, 0, 28, h)
    ctx.fillStyle = '#2B3A55'
    ctx.font = FONT.sans(600, 17)
    ctx.fillText('Leadership', 16, 36)
    ctx.font = `italic ${FONT.sans(500, 14)}`
    leadership.slice(0, 5).forEach((l, i) => ctx.fillText(`· ${l.org}`, 16, 64 + i * 22))
  })
  return (
    <Interactive
      id="notebook"
      position={PLACE.notebook.p}
      rotation={[0, PLACE.notebook.r, 0]}
      shadow={{ width: 1.0, depth: 0.68 }}
    >
      <Body geometry={body} outline />
      <Decal texture={texture} size={[0.92, 0.6]} position={[0, 0.0556, 0]} rotation={[-Math.PI / 2, 0, 0]} />
    </Interactive>
  )
}

/** Wall clock showing the viewer's local time, with a ticking second hand. */
export function WallClock() {
  const rim = useModel(() => [
    { g: cyl(0.42, 0.42, 0.07, 40), c: '#FFFFFF', p: [0, 0, 0.035], r: [Math.PI / 2, 0, 0] },
    { g: cyl(0.03, 0.03, 0.03, 12), c: palette.metal, p: [0, 0, 0.1], r: [Math.PI / 2, 0, 0] },
  ])
  const hourHand = useModel(() => [{ g: rbox(0.04, 0.22, 0.012, 0.006), c: palette.metal, p: [0, 0.08, 0] }])
  const minuteHand = useModel(() => [{ g: rbox(0.026, 0.32, 0.012, 0.006), c: palette.metal, p: [0, 0.12, 0] }])
  const secondHand = useModel(() => [
    { g: box(0.01, 0.4, 0.008), c: palette.gold, p: [0, 0.12, 0] },
    { g: cyl(0.022, 0.022, 0.01, 14), c: palette.gold, p: [0, 0, 0], r: [Math.PI / 2, 0, 0] },
  ])
  const { texture } = useCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#FBFCFE'
    ctx.fillRect(0, 0, w, h)
    ctx.translate(w / 2, h / 2)
    for (let i = 0; i < 60; i++) {
      const major = i % 5 === 0
      ctx.fillStyle = major ? palette.ink : '#94A3B8'
      ctx.save()
      ctx.rotate((i / 60) * Math.PI * 2)
      ctx.fillRect(-(major ? 3 : 1), -h / 2 + 10, major ? 6 : 2, major ? 18 : 8)
      ctx.restore()
    }
    ctx.fillStyle = palette.accent
    ctx.font = FONT.sans(600, 16)
    ctx.textAlign = 'center'
    ctx.fillText('HD', 0, 46)
  })
  const hourRef = useRef<Group>(null)
  const minuteRef = useRef<Group>(null)
  const secondRef = useRef<Group>(null)

  // Real time is information, so it runs even with reduced motion; only the tick's overshoot is dropped.
  useFrame(() => {
    const d = new Date()
    const sec = d.getSeconds() + d.getMilliseconds() / 1000
    const min = d.getMinutes() + sec / 60
    const tickProgress = ambientOn() ? easeOutBack(clamp01((sec % 1) / 0.18)) : 1
    const tick = Math.floor(sec) - 1 + tickProgress
    const TAU = Math.PI * 2
    if (secondRef.current) secondRef.current.rotation.z = -(tick / 60) * TAU
    if (minuteRef.current) minuteRef.current.rotation.z = -(min / 60) * TAU
    if (hourRef.current) hourRef.current.rotation.z = -(((d.getHours() % 12) + min / 60) / 12) * TAU
  })

  return (
    <group position={PLACE.clock.p}>
      <Body geometry={rim} castShadow={false} />
      <Decal texture={texture} position={[0, 0, 0.072]}>
        <circleGeometry args={[0.38, 40]} />
      </Decal>
      <group ref={hourRef} position={[0, 0, 0.08]}>
        <Body geometry={hourHand} castShadow={false} />
      </group>
      <group ref={minuteRef} position={[0, 0, 0.086]}>
        <Body geometry={minuteHand} castShadow={false} />
      </group>
      <group ref={secondRef} position={[0, 0, 0.092]}>
        <Body geometry={secondHand} castShadow={false} />
      </group>
    </group>
  )
}
