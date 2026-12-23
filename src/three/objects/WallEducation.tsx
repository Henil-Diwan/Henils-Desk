// Back wall above the desk: two framed diplomas and the UCLA pennant (Education).
import { ExtrudeGeometry, Shape } from 'three'
import { education, type Education } from '../../data/resume'
import { Body, useModel } from '../Body'
import { FONT, fitText } from '../canvasTexture'
import { Interactive, LIFT } from '../interaction/Interactive'
import { PLACE, type V3 } from '../layout'
import { palette } from '../palette'
import { cyl, rbox, sphere } from './geo'
import { Decal, useCanvasTexture } from './Decal'

const FRAME_W = 1.05
const FRAME_H = 0.8
const FRAME_D = 0.05
const MAT = 0.07

function Diploma({ school, position }: { school: Education; position: V3 }) {
  const frame = useModel(() => [
    { g: rbox(FRAME_W, FRAME_H, FRAME_D, 0.02), c: palette.oakDark, p: [0, 0, FRAME_D / 2] },
  ])
  const { texture } = useCanvasTexture(
    420,
    300,
    (ctx, w, h) => {
      ctx.fillStyle = palette.paper
      ctx.fillRect(0, 0, w, h)
      ctx.strokeStyle = '#D9C27A'
      ctx.lineWidth = 3
      ctx.strokeRect(12, 12, w - 24, h - 24)
      ctx.textAlign = 'center'
      ctx.fillStyle = '#64748B'
      ctx.font = FONT.sans(500, 14)
      ctx.fillText('This certifies that', w / 2, 58)
      ctx.fillStyle = palette.ink
      ctx.font = FONT.sans(700, 26)
      ctx.fillText('Henil Diwan', w / 2, 96)
      ctx.fillStyle = '#334155'
      fitText(ctx, school.degree, w - 60, 15, (px) => FONT.sans(500, px))
      ctx.fillText(school.degree, w / 2, 132)
      ctx.fillStyle = palette.accent
      fitText(ctx, school.school, w - 60, 17, (px) => FONT.sans(600, px))
      ctx.fillText(school.school, w / 2, 170)
      if (school.gpa) {
        ctx.fillStyle = '#64748B'
        ctx.font = FONT.sans(500, 13)
        ctx.fillText(`CGPA ${school.gpa}`, w / 2, 196)
      }
      // Seal
      ctx.fillStyle = '#E8C64A'
      ctx.beginPath()
      ctx.arc(w - 64, h - 62, 26, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = '#C9A227'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(w - 64, h - 62, 19, 0, Math.PI * 2)
      ctx.stroke()
      ctx.strokeStyle = '#94A3B8'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(48, h - 52)
      ctx.lineTo(170, h - 52)
      ctx.stroke()
    },
    [school.id],
  )

  return (
    <Interactive id={`edu-${school.id}`} position={position} lift={LIFT.backWall}>
      <Body geometry={frame} outline castShadow={false} />
      <Decal texture={texture} size={[FRAME_W - MAT * 2, FRAME_H - MAT * 2]} position={[0, 0, FRAME_D + 0.002]} />
    </Interactive>
  )
}

function Pennant({ school }: { school: Education }) {
  const LEN = 1.45
  const HALF_H = 0.3
  const body = useModel(() => {
    const s = new Shape()
    s.moveTo(0, HALF_H)
    s.lineTo(LEN, 0.02)
    s.quadraticCurveTo(LEN + 0.02, 0, LEN, -0.02)
    s.lineTo(0, -HALF_H)
    s.closePath()
    const flag = new ExtrudeGeometry(s, { depth: 0.02, bevelEnabled: false })
    const stripe = new Shape()
    stripe.moveTo(0, HALF_H)
    stripe.lineTo(0.14, HALF_H - 0.03)
    stripe.lineTo(0.14, -HALF_H + 0.03)
    stripe.lineTo(0, -HALF_H)
    stripe.closePath()
    const band = new ExtrudeGeometry(stripe, { depth: 0.022, bevelEnabled: false })
    return [
      { g: flag, c: palette.accent, p: [0.04, 0, 0.015] },
      { g: band, c: palette.gold, p: [0.04, 0, 0.015] },
      { g: cyl(0.025, 0.025, HALF_H * 2 + 0.16, 12), c: palette.oakDark, p: [0.03, 0, 0.04] },
      { g: sphere(0.035, 10, 8), c: palette.gold, p: [0.03, HALF_H + 0.09, 0.04] },
      { g: sphere(0.035, 10, 8), c: palette.gold, p: [0.03, -HALF_H - 0.09, 0.04] },
    ]
  })
  const { texture } = useCanvasTexture(
    300,
    110,
    (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h)
      ctx.fillStyle = palette.gold
      ctx.font = FONT.sans(700, 72)
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(school.shortName, w / 2, h / 2 + 4)
    },
    [school.shortName],
  )
  return (
    <Interactive id={`edu-${school.id}`} position={PLACE.pennant.p} lift={LIFT.backWall}>
      <group position={[-LEN / 2, 0, 0]} rotation={[0, 0, -0.08]}>
        <Body geometry={body} outline castShadow={false} />
        {/* Text sits in the wide half of the tapering flag. */}
        <Decal texture={texture} transparent size={[0.72, 0.26]} position={[0.62, 0.0, 0.0365]} />
      </group>
    </Interactive>
  )
}

export function WallEducation() {
  const find = (id: Education['id']) => education.find((e) => e.id === id)
  const vit = find('vit')
  const iitm = find('iitm')
  const ucla = find('ucla')
  return (
    <>
      {vit && <Diploma school={vit} position={PLACE.diplomaVit.p} />}
      {iitm && <Diploma school={iitm} position={PLACE.diplomaIitm.p} />}
      {ucla && <Pennant school={ucla} />}
    </>
  )
}
