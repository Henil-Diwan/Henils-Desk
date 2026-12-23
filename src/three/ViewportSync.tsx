import { useFrame, useThree } from '@react-three/fiber'

/**
 * Keeps the canvas the size of its container. R3F resizes from a
 * ResizeObserver, which can miss a window resize (e.g. while the tab was
 * hidden or the window was being snapped), leaving the room drawn in a
 * stale, smaller rectangle. This checks every frame and corrects it.
 */
export function ViewportSync() {
  const get = useThree((s) => s.get)
  useFrame(() => {
    const { gl, size, setSize } = get()
    const box = gl.domElement.parentElement
    if (!box) return
    const w = box.clientWidth
    const h = box.clientHeight
    if (w > 0 && h > 0 && (w !== size.width || h !== size.height)) setSize(w, h)
  })
  return null
}
