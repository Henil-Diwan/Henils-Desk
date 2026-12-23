// A framed score report standing on the desk (Test scores).
import { testScores } from '../../data/resume'
import { Body, useModel } from '../Body'
import { FONT, fitText } from '../canvasTexture'
import { Interactive } from '../interaction/Interactive'
import { PLACE } from '../layout'
import { palette } from '../palette'
import { box, rbox } from './geo'
import { Decal, useCanvasTexture } from './Decal'

const W = 0.72
const H = 0.54
const D = 0.04
const TILT = -0.22 // leans back on its easel
const BORDER = 0.05

export function ScoreFrame() {
  const body = useModel(() => [
    // Frame, centred on the stand's pivot at the front bottom edge.
    { g: rbox(W, H, D, 0.018), c: palette.metal, p: [0, H / 2, 0] },
    // Easel leg behind.
    { g: box(0.05, H * 0.85, 0.02), c: palette.metal, p: [0, H * 0.4, -0.12], r: [0.38, 0, 0] },
  ])

  const { texture } = useCanvasTexture(
    384,
    288,
    (ctx, w, h) => {
      ctx.fillStyle = palette.paper
      ctx.fillRect(0, 0, w, h)
      ctx.fillStyle = palette.accent
      ctx.fillRect(0, 0, w, 10)
      ctx.textAlign = 'left'
      ctx.fillStyle = '#64748B'
      ctx.font = FONT.sans(600, 17)
      ctx.fillText('Test scores', 22, 44)
      const col = (w - 44) / testScores.length
      testScores.forEach((t, i) => {
        const x = 22 + i * col
        const [score, out] = t.score.split('/')
        ctx.fillStyle = '#64748B'
        ctx.font = FONT.sans(600, 18)
        ctx.fillText(t.name, x, 96)
        ctx.fillStyle = palette.ink
        fitText(ctx, score ?? t.score, col - 20, 72, (px) => FONT.sans(700, px))
        ctx.fillText(score ?? t.score, x, 170)
        const wScore = ctx.measureText(score ?? t.score).width
        if (out) {
          ctx.fillStyle = '#94A3B8'
          ctx.font = FONT.sans(500, 22)
          ctx.fillText(`/${out}`, x + wScore + 4, 170)
        }
      })
      // Section breakdown under the first (GRE) score.
      const detail = testScores[0]?.detail
      if (detail) {
        ctx.fillStyle = '#475569'
        fitText(ctx, detail, w - 44, 16, (px) => FONT.sans(500, px))
        ctx.fillText(detail, 22, 222)
      }
      ctx.strokeStyle = '#E2E8F0'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(22, 246)
      ctx.lineTo(w - 22, 246)
      ctx.stroke()
      ctx.fillStyle = palette.gold
      ctx.beginPath()
      ctx.arc(w - 36, 262, 10, 0, Math.PI * 2)
      ctx.fill()
    },
    [],
  )

  return (
    <Interactive id="scores" position={PLACE.scores.p} rotation={[0, PLACE.scores.r, 0]} shadow={{ width: W, depth: 0.3 }}>
      <group rotation={[TILT, 0, 0]}>
        <Body geometry={body} outline />
        <Decal texture={texture} size={[W - BORDER * 2, H - BORDER * 2]} position={[0, H / 2, D / 2 + 0.002]} />
      </group>
    </Interactive>
  )
}
