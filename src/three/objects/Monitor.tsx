import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Mesh, MeshBasicMaterial } from 'three'
import { profile } from '../../data/resume'
import { Body, useModel } from '../Body'
import { FONT, type Draw } from '../canvasTexture'
import { Interactive } from '../interaction/Interactive'
import { MONITOR, PLACE } from '../layout'
import { ambientOn, clamp01, introElapsed } from '../motion'
import { screenLevel } from '../useNight'
import { palette } from '../palette'
import { box, rbox } from './geo'
import { Decal, useCanvasTexture } from './Decal'

const ASCII = [
  ' _  _ ___ _  _ ___ _    ',
  '| || | __| \\| |_ _| |   ',
  '| __ | _|| .` || || |__ ',
  '|_||_|___|_|\\_|___|____|',
]

/**
 * Terminal screen. `chars` limits how much of the command is typed and
 * `showOutput` reveals the header, so Phase 4 can animate it.
 */
export const drawTerminal =
  (chars = Infinity, showOutput = true, cursorOn = true): Draw =>
  (ctx, w, h) => {
    ctx.fillStyle = palette.terminalBg
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = '#1A2433'
    ctx.fillRect(0, 0, w, 26)
    ;['#F26B6B', '#F5C451', '#5BC77B'].forEach((c, i) => {
      ctx.fillStyle = c
      ctx.beginPath()
      ctx.arc(16 + i * 15, 13, 4.5, 0, Math.PI * 2)
      ctx.fill()
    })
    ctx.fillStyle = '#8B98AB'
    ctx.font = FONT.mono(500, 12)
    ctx.textAlign = 'center'
    ctx.fillText('henil@desk: ~', w / 2, 17)
    ctx.textAlign = 'left'

    const x = 18
    let y = 56
    const cmd = 'npx henil-resume'
    ctx.font = FONT.mono(500, 17)
    ctx.fillStyle = '#7EE787'
    ctx.fillText('$', x, y)
    ctx.fillStyle = '#E6EDF3'
    const typed = cmd.slice(0, chars)
    ctx.fillText(typed, x + 20, y)
    let cursorX = x + 20 + ctx.measureText(typed).width + 2
    let cursorY = y

    if (showOutput) {
      y += 30
      ctx.font = FONT.mono(500, 15)
      ctx.fillStyle = '#79C0FF'
      for (const line of ASCII) {
        ctx.fillText(line, x, y)
        y += 18
      }
      y += 14
      ctx.font = FONT.mono(500, 16)
      ctx.fillStyle = '#E6EDF3'
      ctx.fillText(profile.name, x, y)
      y += 22
      ctx.fillStyle = '#8B98AB'
      ctx.fillText(profile.title, x, y)
      y += 30
      ctx.font = FONT.mono(500, 14)
      ctx.fillStyle = '#F5C451'
      ctx.fillText('› About   Projects   Contact', x, y)
      y += 30
      ctx.font = FONT.mono(500, 17)
      ctx.fillStyle = '#7EE787'
      ctx.fillText('$', x, y)
      cursorX = x + 20
      cursorY = y
    }
    if (cursorOn) {
      ctx.fillStyle = '#E6EDF3'
      ctx.fillRect(cursorX, cursorY - 14, 9, 18)
    }
  }

const COMMAND_LENGTH = 'npx henil-resume'.length
const ON_AT = 1.1 // intro second the monitor turns on
const TYPE_DELAY = 0.4
const CHAR_TIME = 0.055
const TYPED_AT = TYPE_DELAY + COMMAND_LENGTH * CHAR_TIME
const OUTPUT_AT = TYPED_AT + 0.25
const BLINK = 0.53

const drawOff: Draw = (ctx, w, h) => {
  ctx.fillStyle = '#05080D'
  ctx.fillRect(0, 0, w, h)
}

export function Monitor() {
  const { w, h, neck, depth } = MONITOR
  const body = useModel(() => [
    { g: rbox(0.72, 0.05, 0.46, 0.02), c: palette.metal, p: [0, 0.025, 0] },
    { g: rbox(0.12, neck + 0.2, 0.06, 0.02), c: palette.metal, p: [0, (neck + 0.2) / 2, -0.12] },
    { g: rbox(w, h, depth, 0.03, 3), c: palette.bezel, p: [0, neck + h / 2, 0] },
    { g: box(0.3, 0.2, 0.04), c: palette.metal, p: [0, neck + h / 2, -depth / 2 - 0.02] },
  ])
  const { texture, redraw } = useCanvasTexture(512, 300, drawOff)
  const screen = useRef<Mesh>(null)
  const onAt = useRef<number | null>(null)
  const shown = useRef('')

  useFrame(() => {
    const now = performance.now() / 1000
    const e = introElapsed()
    if (onAt.current === null) {
      if (e === Infinity) onAt.current = now - OUTPUT_AT // skipped or reduced motion: show the finished screen
      else if (e >= ON_AT) onAt.current = now
    }
    const s = onAt.current === null ? -1 : now - onAt.current

    const mat = screen.current?.material as MeshBasicMaterial | undefined
    mat?.color.setScalar((s < 0 ? 1 : Math.max(0.15, clamp01(s / 0.3))) * screenLevel())

    let state = 'off'
    let draw: Draw = drawOff
    if (s >= 0) {
      const chars = Math.max(0, Math.min(COMMAND_LENGTH, Math.floor((s - TYPE_DELAY) / CHAR_TIME)))
      const output = s >= OUTPUT_AT
      // Solid while typing; blinks once the prompt is waiting (solid under reduced motion).
      const cursor = !output || !ambientOn() || Math.floor(s / BLINK) % 2 === 0
      state = `${chars}|${output}|${cursor}`
      draw = drawTerminal(chars, output, cursor)
    }
    if (state !== shown.current) {
      shown.current = state
      redraw(draw)
    }
  })

  return (
    <Interactive
      id="monitor"
      position={PLACE.monitor.p}
      rotation={[0, PLACE.monitor.r, 0]}
      shadow={{ width: 0.72, depth: 0.46 }}
    >
      <Body geometry={body} outline />
      <Decal ref={screen} texture={texture} screen size={[w - 0.08, h - 0.08]} position={[0, neck + h / 2, depth / 2 + 0.002]} />
    </Interactive>
  )
}
