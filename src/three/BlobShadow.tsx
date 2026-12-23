import { forwardRef, useMemo } from 'react'
import { Color, ShaderMaterial, Vector2, type Mesh } from 'three'

interface Props {
  width: number
  depth: number
  /** How far the blur extends past the footprint. */
  spread?: number
  opacity?: number
  color?: string
  radius?: number
  position?: [number, number, number]
  rotation?: [number, number, number]
}

/**
 * Soft rounded-rectangle shadow on a horizontal plane. A static shader, so it
 * costs one cheap draw and no extra render pass. `uOpacity` and `uSpread`
 * can be animated through the material's uniforms (hover lift does).
 */
export const BlobShadow = forwardRef<Mesh, Props>(function BlobShadow(
  { width, depth, spread = 0.4, opacity = 0.22, color = '#3B5378', radius = 0.1, position, rotation },
  ref,
) {
  const maxSpread = spread * 2.5
  const size: [number, number] = [width + maxSpread * 2, depth + maxSpread * 2]

  const material = useMemo(
    () =>
      new ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: {
          uColor: { value: new Color(color) },
          uOpacity: { value: opacity },
          uHalf: { value: new Vector2(width / 2, depth / 2) },
          uSize: { value: new Vector2(size[0], size[1]) },
          uSpread: { value: spread },
          uRadius: { value: Math.min(radius, width / 2, depth / 2) },
        },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform vec3 uColor;
          uniform float uOpacity;
          uniform vec2 uHalf;
          uniform vec2 uSize;
          uniform float uSpread;
          uniform float uRadius;
          varying vec2 vUv;
          void main() {
            vec2 p = (vUv - 0.5) * uSize;
            vec2 q = abs(p) - (uHalf - uRadius);
            float dist = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uRadius;
            float a = 1.0 - smoothstep(-uSpread * 0.6, uSpread, dist);
            gl_FragColor = vec4(uColor, a * a * uOpacity);
            #include <colorspace_fragment>
          }
        `,
      }),
    // Shape-defining values only; opacity and spread are animated via uniforms.
    [width, depth, color, radius],
  )

  return (
    <mesh
      ref={ref}
      rotation={rotation ?? [-Math.PI / 2, 0, 0]}
      position={position}
      material={material}
      renderOrder={-1}
    >
      <planeGeometry args={size} />
    </mesh>
  )
})
