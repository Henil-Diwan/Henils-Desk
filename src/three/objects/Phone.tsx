import { useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import type { Group, Mesh, MeshBasicMaterial } from 'three'
import { useAppStore } from '../../state/store'
import { Body, useModel } from '../Body'
import { FONT, type Draw } from '../canvasTexture'
import { Interactive } from '../interaction/Interactive'
import { PLACE } from '../layout'
import { cycle, sinceIntro } from '../motion'
import { screenLevel } from '../useNight'
import { palette } from '../palette'
import { cyl, rbox } from './geo'
import { Decal, useCanvasTexture } from './Decal'

const W = 0.36
const L = 0.72

/** Lock screen. `awake` brightens it and shows the notification. */
export const drawPhoneScreen =
  (awake = false): Draw =>
  (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h)
    g.addColorStop(0, awake ? '#2E5F8A' : '#141B26')
    g.addColorStop(1, awake ? '#173451' : '#0B1018')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, h)
    ctx.textAlign = 'center'
    ctx.fillStyle = awake ? '#FFFFFF' : 'rgba(255,255,255,0.28)'
    ctx.font = FONT.sans(300, 56)
    const now = new Date()
    ctx.fillText(`${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}`, w / 2, h * 0.24)
    if (awake) {
      ctx.fillStyle = 'rgba(255,255,255,0.92)'
      ctx.beginPath()
      ctx.roundRect(14, h * 0.36, w - 28, 64, 14)
      ctx.fill()
      ctx.textAlign = 'left'
      ctx.fillStyle = palette.ink
      ctx.font = FONT.sans(600, 15)
      ctx.fillText('New message', 28, h * 0.36 + 26)
      ctx.font = FONT.sans(400, 15)
      ctx.fillText("Let's talk?", 28, h * 0.36 + 48)
    }
  }

const BUZZ_FIRST = 6 // seconds after the intro
const BUZZ_PERIOD = 20
const BUZZ_SHAKE = 0.6
const AWAKE_FOR = 5
const BUBBLE_FOR = 4

export function Phone() {
  const body = useModel(() => [
    { g: rbox(W, 0.035, L, 0.03, 3), c: '#222836', p: [0, 0.0175, 0] },
    { g: cyl(0.03, 0.03, 0.01, 16), c: '#3A4252', p: [-W / 2 + 0.07, 0.006, -L / 2 + 0.08] },
  ])
  const { texture, redraw } = useCanvasTexture(220, 440, drawPhoneScreen(false))
  const shake = useRef<Group>(null)
  const screen = useRef<Mesh>(null)
  const awake = useRef(false)
  const lastMinute = useRef(new Date().getMinutes())
  const [bubble, setBubble] = useState(false)
  const cardOpen = useAppStore((s) => s.selectedId === 'phone')

  useFrame(() => {
    // Only buzz while nobody is reading the contact card.
    const s = cardOpen ? -1 : cycle('phone', sinceIntro(), BUZZ_FIRST, BUZZ_PERIOD, AWAKE_FOR)
    const g = shake.current
    if (g) {
      const k = s >= 0 && s < BUZZ_SHAKE ? Math.sin((s / BUZZ_SHAKE) * Math.PI) : 0
      g.rotation.y = Math.sin(s * 2 * Math.PI * 28) * 0.04 * k
      g.position.y = Math.abs(Math.sin(s * 2 * Math.PI * 14)) * 0.012 * k
    }
    const isAwake = s >= 0
    const minute = new Date().getMinutes()
    if (isAwake !== awake.current || minute !== lastMinute.current) {
      awake.current = isAwake
      lastMinute.current = minute
      redraw(drawPhoneScreen(isAwake))
    }
    const mat = screen.current?.material as MeshBasicMaterial | undefined
    mat?.color.setScalar((isAwake ? 1.1 : 1) * screenLevel())
    const showBubble = s >= 0 && s < BUBBLE_FOR
    if (showBubble !== bubble) setBubble(showBubble)
  })

  return (
    <Interactive id="phone" position={PLACE.phone.p} rotation={[0, PLACE.phone.r, 0]} shadow={{ width: W, depth: L }}>
      <group ref={shake}>
        <Body geometry={body} outline />
        <Decal
          ref={screen}
          texture={texture}
          screen
          size={[W - 0.04, L - 0.05]}
          position={[0, 0.0355, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        />
      </group>
      {bubble && (
        <Html position={[0, 0.45, 0]} center zIndexRange={[9, 0]} style={{ pointerEvents: 'none' }}>
          {/* Decorative; screen readers would otherwise hear it every 20 s. */}
          <div className="notif" aria-hidden="true">
            <b>New message</b>
            <span>Let's talk?</span>
          </div>
        </Html>
      )}
    </Interactive>
  )
}
