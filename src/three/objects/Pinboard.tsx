// Side-wall cork board: pinned certification cards (Certifications) and sticky notes (Skills).
import { useMemo } from 'react'
import { PlaneGeometry } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { certifications, skills } from '../../data/resume'
import { Body, useModel } from '../Body'
import { FONT, fitText, roundRect } from '../canvasTexture'
import { ActiveOutline, Interactive, LIFT } from '../interaction/Interactive'
import { PLACE, STICKY_NOTES, type V3 } from '../layout'
import type { Piece } from '../merge'
import { palette } from '../palette'
import { rbox, sphere } from './geo'
import { Decal, useCanvasTexture } from './Decal'

const { w: W, h: H } = PLACE.pinboard
const D = 0.07
const INSET = 0.07
const CORK_W = W - INSET * 2
const CORK_H = H - INSET * 2
const CANVAS_W = 600
const CANVAS_H = Math.round((CANVAS_W * CORK_H) / CORK_W)
// Board faces +x (into the room): local +z points out of the wall.
const ROTATION: V3 = [0, Math.PI / 2, 0]

interface Card {
  x: number
  y: number
  w: number
  h: number
  draw: (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) => void
}

const NOTE_COLORS = ['#FFE680', '#FFD0DC', '#CDEFD9']
const NOTE_SIZE = 0.44

/** Certification cards laid out on the right (back) part of the cork; notes take the left. */
function certCards(): Card[] {
  const aws = certifications.find((c) => c.kind === 'aws')
  const azure = certifications.filter((c) => c.kind === 'azure')
  const gcp = certifications.find((c) => c.kind === 'gcp')
  const others = certifications.filter((c) => c.kind === 'other')
  const azureCodes = azure.map((c) => /\(([A-Z]{2}-\d{3})\)/.exec(c.name)?.[1]).filter(Boolean)

  const titleCard =
    (bg: string, fg: string, title: string, sub: string, accent?: (ctx: CanvasRenderingContext2D, x: number, y: number, w: number) => void) =>
    (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) => {
      ctx.fillStyle = bg
      roundRect(ctx, x, y, w, h, 8)
      ctx.fill()
      accent?.(ctx, x, y, w)
      ctx.fillStyle = fg
      ctx.textAlign = 'left'
      fitText(ctx, title, w - 24, 24, (px) => FONT.sans(700, px))
      ctx.fillText(title, x + 12, y + h * 0.48)
      ctx.globalAlpha = 0.8
      fitText(ctx, sub, w - 24, 13, (px) => FONT.sans(500, px))
      ctx.fillText(sub, x + 12, y + h * 0.48 + 22)
      ctx.globalAlpha = 1
    }

  const cards: Omit<Card, 'x' | 'y'>[] = []
  if (aws)
    cards.push({
      w: 150,
      h: 104,
      draw: titleCard('#232F3E', '#FFFFFF', 'AWS', 'Cloud Practitioner', (ctx, x, y, w) => {
        ctx.strokeStyle = '#FF9900'
        ctx.lineWidth = 4
        ctx.beginPath()
        ctx.arc(x + w - 34, y + 20, 16, 0.2 * Math.PI, 0.8 * Math.PI)
        ctx.stroke()
      }),
    })
  if (azure.length)
    cards.push({ w: 150, h: 104, draw: titleCard('#1F6FC4', '#FFFFFF', 'Azure', azureCodes.join(' · ')) })
  if (gcp)
    cards.push({
      w: 150,
      h: 104,
      draw: titleCard('#FFFFFF', palette.ink, 'Google Cloud', 'Skills badges', (ctx, x, y, w) => {
        ;['#4285F4', '#EA4335', '#FBBC05', '#34A853'].forEach((c, i) => {
          ctx.fillStyle = c
          ctx.beginPath()
          ctx.arc(x + w - 62 + i * 14, y + 20, 5, 0, Math.PI * 2)
          ctx.fill()
        })
      }),
    })
  for (const o of others)
    cards.push({
      w: 150,
      h: 104,
      draw: (ctx, x, y, w, h) => {
        ctx.fillStyle = palette.paper
        roundRect(ctx, x, y, w, h, 4)
        ctx.fill()
        ctx.strokeStyle = '#D9C27A'
        ctx.lineWidth = 2
        ctx.strokeRect(x + 6, y + 6, w - 12, h - 12)
        ctx.fillStyle = palette.accent
        ctx.textAlign = 'left'
        fitText(ctx, o.issuer, w - 28, 15, (px) => FONT.sans(700, px))
        ctx.fillText(o.issuer, x + 14, y + 30)
        ctx.fillStyle = palette.ink
        // Wrap the name over up to three lines.
        ctx.font = FONT.sans(500, 12)
        const words = o.name.split(' ')
        let line = ''
        let ly = y + 52
        for (const word of words) {
          const next = line ? `${line} ${word}` : word
          if (ctx.measureText(next).width > w - 28 && line) {
            ctx.fillText(line, x + 14, ly)
            line = word
            ly += 16
          } else line = next
        }
        ctx.fillText(line, x + 14, ly)
      },
    })

  // Two columns on the back (right) side of the board.
  const x0 = CANVAS_W - 2 * 162 - 8
  return cards.map((c, i) => ({
    ...c,
    x: x0 + (i % 2) * 162 + ((i * 13) % 7) - 3,
    y: 18 + Math.floor(i / 2) * 118 + ((i * 7) % 9) - 4,
  }))
}

/** Board-local x of a note: world +z (toward the viewer) is local −x on this rotated board. */
const noteX = (z: number) => -z

function Board() {
  const cards = useMemo(certCards, [])
  const frame = useModel(() => {
    const pieces: Piece[] = [{ g: rbox(W, H, D, 0.03), c: palette.oakDark, p: [0, 0, D / 2] }]
    // Push pins at each card's top center.
    const pinColors = [palette.red, palette.accent, palette.gold]
    cards.forEach((c, i) => {
      const u = (c.x + c.w / 2) / CANVAS_W
      const v = (c.y + 10) / CANVAS_H
      pieces.push({
        g: sphere(0.028, 10, 8),
        c: pinColors[i % pinColors.length]!,
        p: [-CORK_W / 2 + u * CORK_W, CORK_H / 2 - v * CORK_H, D + 0.03],
      })
    })
    return pieces
  })
  const { texture } = useCanvasTexture(CANVAS_W, CANVAS_H, (ctx, w, h) => {
    ctx.fillStyle = palette.cork
    ctx.fillRect(0, 0, w, h)
    // Deterministic speckle so cork reads as cork.
    for (let i = 0; i < 900; i++) {
      const x = (i * 97.13) % w
      const y = (i * 57.71 + (i % 7) * 13) % h
      ctx.fillStyle = i % 3 ? 'rgba(120,80,40,0.16)' : 'rgba(255,240,220,0.18)'
      ctx.fillRect(x, y, 2, 2)
    }
    for (const c of cards) {
      ctx.save()
      ctx.shadowColor = 'rgba(40,25,10,0.25)'
      ctx.shadowBlur = 6
      ctx.shadowOffsetY = 3
      c.draw(ctx, c.x, c.y, c.w, c.h)
      ctx.restore()
    }
  })
  return (
    <Interactive id="certs" position={PLACE.pinboard.p} rotation={ROTATION} lift={LIFT.backWall}>
      <Body geometry={frame} outline castShadow={false} />
      <Decal texture={texture} size={[CORK_W, CORK_H]} position={[0, 0, D + 0.002]} />
    </Interactive>
  )
}

function StickyNotes() {
  const groups = useMemo(() => {
    const out: (typeof skills)[] = STICKY_NOTES.map(() => [])
    skills.forEach((s, i) => out[i % out.length]!.push(s))
    return out
  }, [])

  // All notes share one texture: each plane maps to its third of the atlas.
  const geometry = useMemo(() => {
    const planes = STICKY_NOTES.map((n, i) => {
      const g = new PlaneGeometry(NOTE_SIZE, NOTE_SIZE)
      const uv = g.getAttribute('uv')
      for (let k = 0; k < uv.count; k++) uv.setX(k, (i + uv.getX(k)) / STICKY_NOTES.length)
      g.rotateZ(n.r)
      g.translate(noteX(n.z), n.y, D + 0.012 + i * 0.002)
      return g
    })
    const merged = mergeGeometries(planes)!
    planes.forEach((p) => p.dispose())
    return merged
  }, [])

  const size = 200
  const { texture } = useCanvasTexture(size * STICKY_NOTES.length, size, (ctx, _w, h) => {
    groups.forEach((list, i) => {
      const x = i * size
      ctx.fillStyle = NOTE_COLORS[i % NOTE_COLORS.length]!
      ctx.fillRect(x, 0, size, h)
      ctx.fillStyle = 'rgba(0,0,0,0.06)'
      ctx.fillRect(x, 0, size, 20)
      ctx.textAlign = 'left'
      let y = 46
      for (const g of list) {
        ctx.fillStyle = '#2A2414'
        fitText(ctx, g.name, size - 28, 18, (px) => FONT.sans(700, px))
        ctx.fillText(g.name, x + 14, y)
        y += 20
        ctx.fillStyle = '#4A4230'
        ctx.font = FONT.sans(500, 13)
        const items = g.items.slice(0, 3).join(', ')
        fitText(ctx, items, size - 28, 13, (px) => FONT.sans(500, px))
        ctx.fillText(items, x + 14, y)
        y += 32
      }
    })
  })

  return (
    // Notes are pinned to the board, so they lift with it; otherwise the lifted cork would cover them.
    <Interactive id="skills" position={PLACE.pinboard.p} rotation={ROTATION} lift={LIFT.backWall} liftWith="certs">
      <Decal texture={texture} geometry={geometry}>
        <ActiveOutline />
      </Decal>
    </Interactive>
  )
}

export function Pinboard() {
  return (
    <>
      <Board />
      <StickyNotes />
    </>
  )
}
