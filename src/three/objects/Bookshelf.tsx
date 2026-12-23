// Side-wall shelf (Publications). Filler books, brackets and the rocket are one merged body;
// the three publication books are separate interactive objects with readable spines.
import { publications, type Publication } from '../../data/resume'
import { Body, useModel } from '../Body'
import { FONT, fitText } from '../canvasTexture'
import { Interactive, LIFT } from '../interaction/Interactive'
import { SIDE_WALL_X } from '../dims'
import { PLACE, SHELF_ITEMS, type ShelfItem } from '../layout'
import type { Piece } from '../merge'
import { palette } from '../palette'
import { box, cyl, rbox } from './geo'
import { Decal, useCanvasTexture } from './Decal'

const SHELF_DEPTH = 0.55
const BOOK_DEPTH = 0.44
const BOOK_X = SIDE_WALL_X + 0.03 + BOOK_DEPTH / 2
const SHELF_Y = PLACE.shelf.p[1]
const PUB_COLORS = [palette.accent, '#1D5A88', '#3E8BC9']

function Shelf() {
  const geometry = useModel(() => {
    const L = PLACE.shelf.length
    const z = PLACE.shelf.p[2]
    const pieces: Piece[] = [
      { g: rbox(SHELF_DEPTH, 0.07, L, 0.02), c: palette.desk, p: [SIDE_WALL_X + SHELF_DEPTH / 2, SHELF_Y - 0.035, z] },
    ]
    for (const dz of [-L / 2 + 0.3, L / 2 - 0.3]) {
      pieces.push({ g: box(0.36, 0.05, 0.05), c: palette.metal, p: [SIDE_WALL_X + 0.18, SHELF_Y - 0.1, z + dz] })
      pieces.push({ g: box(0.05, 0.3, 0.05), c: palette.metal, p: [SIDE_WALL_X + 0.025, SHELF_Y - 0.22, z + dz] })
    }
    for (const item of SHELF_ITEMS) {
      if (item.kind === 'filler') {
        pieces.push({
          g: rbox(BOOK_DEPTH - 0.04, item.height, item.width, 0.012),
          c: item.color,
          p: [BOOK_X - 0.02, SHELF_Y + item.height / 2, item.z],
        })
      } else if (item.kind === 'rocket') {
        pieces.push(...rocket(item))
      }
    }
    return pieces
  })
  return <Body geometry={geometry} />
}

/** Small rocket model standing next to the spacecraft paper. */
function rocket(item: ShelfItem): Piece[] {
  const x = BOOK_X
  const z = item.z
  const y = SHELF_Y
  const pieces: Piece[] = [
    { g: cyl(0.12, 0.14, 0.04, 20), c: palette.metal, p: [x, y + 0.02, z] },
    { g: cyl(0.085, 0.09, 0.5, 18), c: '#FFFFFF', p: [x, y + 0.33, z] },
    { g: cyl(0.001, 0.085, 0.22, 18), c: palette.accent, p: [x, y + 0.69, z] },
    { g: cyl(0.03, 0.03, 0.014, 14), c: palette.gold, p: [x + 0.088, y + 0.42, z], r: [0, 0, Math.PI / 2] },
  ]
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + Math.PI / 6
    pieces.push({
      g: box(0.13, 0.17, 0.014),
      c: palette.accent,
      p: [x + Math.cos(a) * 0.11, y + 0.14, z + Math.sin(a) * 0.11],
      r: [0, -a, 0],
    })
  }
  return pieces
}

function PubBook({ pub, item, color }: { pub: Publication; item: ShelfItem; color: string }) {
  const { width, height } = item
  const body = useModel(() => [
    { g: rbox(BOOK_DEPTH, height, width, 0.015), c: color, p: [0, height / 2, 0] },
    { g: box(0.004, 0.05, width - 0.03), c: palette.gold, p: [BOOK_DEPTH / 2 + 0.001, height - 0.1, 0] },
    { g: box(0.004, 0.05, width - 0.03), c: palette.gold, p: [BOOK_DEPTH / 2 + 0.001, 0.1, 0] },
  ], [width, height, color])
  const { texture } = useCanvasTexture(
    88,
    400,
    (ctx, w, h) => {
      ctx.fillStyle = color
      ctx.fillRect(0, 0, w, h)
      ctx.save()
      ctx.translate(w / 2, h / 2)
      ctx.rotate(Math.PI / 2)
      ctx.fillStyle = '#FFFFFF'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      fitText(ctx, pub.shortTitle, h - 90, 30, (px) => FONT.sans(700, px))
      ctx.fillText(pub.shortTitle, 0, -8)
      ctx.fillStyle = 'rgba(255,255,255,0.75)'
      ctx.font = FONT.sans(500, 18)
      ctx.fillText(pub.date, 0, 22)
      ctx.restore()
    },
    [pub.id, color],
  )
  return (
    <Interactive
      id={`pub-${pub.id}`}
      position={[BOOK_X, SHELF_Y, item.z]}
      lift={LIFT.sideWall}
      selectedOffset={[0.3, 0, 0]}
    >
      <Body geometry={body} outline />
      <Decal
        texture={texture}
        size={[width - 0.03, height - 0.3]}
        position={[BOOK_DEPTH / 2 + 0.003, height / 2, 0]}
        rotation={[0, Math.PI / 2, 0]}
      />
    </Interactive>
  )
}

export function Bookshelf() {
  return (
    <>
      <Shelf />
      {SHELF_ITEMS.map((item) => {
        if (item.kind !== 'pub') return null
        const pub = publications[item.index]
        if (!pub) return null
        return <PubBook key={pub.id} pub={pub} item={item} color={PUB_COLORS[item.index % PUB_COLORS.length]!} />
      })}
    </>
  )
}
