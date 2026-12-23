import { CanvasTexture, SRGBColorSpace } from 'three'

export type Draw = (ctx: CanvasRenderingContext2D, w: number, h: number) => void

// Canvas text only uses a web font once it is loaded, and loading is lazy,
// so ask for the exact faces the scene draws with.
const fontsReady: Promise<unknown> =
  typeof document === 'undefined'
    ? Promise.resolve()
    : Promise.all([
        document.fonts.load('400 16px Inter'),
        document.fonts.load('600 16px Inter'),
        document.fonts.load('700 16px Inter'),
        document.fonts.load('500 16px "JetBrains Mono"'),
      ]).catch(() => undefined)

/**
 * Small canvas-drawn texture for text on objects (spines, badges, screens).
 * Draws immediately with fallback fonts, then redraws once web fonts load.
 * The returned `redraw` lets animated screens repaint (Phase 4).
 */
export function makeCanvasTexture(width: number, height: number, draw: Draw) {
  const canvas = document.createElement('canvas')
  canvas.width = Math.min(width, 1024)
  canvas.height = Math.min(height, 1024)
  const ctx = canvas.getContext('2d')!
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 4

  // Animated screens swap the draw function; a font-load repaint must reuse the latest one.
  let current = draw
  const redraw = (fn: Draw = current) => {
    current = fn
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    fn(ctx, canvas.width, canvas.height)
    texture.needsUpdate = true
  }
  redraw()
  void fontsReady.then(() => redraw())
  return { texture, redraw }
}

export const FONT = {
  sans: (weight: number, px: number) => `${weight} ${px}px Inter, "Segoe UI", system-ui, sans-serif`,
  mono: (weight: number, px: number) => `${weight} ${px}px "JetBrains Mono", Consolas, monospace`,
}

export function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
}

/** Shrinks the font until `text` fits `maxWidth`. Returns the size used. */
export function fitText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  px: number,
  font: (px: number) => string,
  minPx = 8,
) {
  let size = px
  ctx.font = font(size)
  while (size > minPx && ctx.measureText(text).width > maxWidth) {
    size -= 1
    ctx.font = font(size)
  }
  return size
}
