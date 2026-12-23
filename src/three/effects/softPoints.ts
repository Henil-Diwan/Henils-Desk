import { AdditiveBlending, Color, NormalBlending, ShaderMaterial } from 'three'

/**
 * Round, soft-edged points with per-point size (world units) and alpha.
 * Orthographic camera: one world unit is `zoom` CSS px, so `uScale` must be
 * set each frame to camera.zoom × pixel ratio.
 */
export function softPointsMaterial(color: string, additive = false) {
  return new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: additive ? AdditiveBlending : NormalBlending,
    uniforms: {
      uColor: { value: new Color(color) },
      uScale: { value: 1 },
    },
    vertexShader: /* glsl */ `
      attribute float aSize;
      attribute float aAlpha;
      uniform float uScale;
      varying float vAlpha;
      void main() {
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = aSize * uScale;
        vAlpha = aAlpha;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      varying float vAlpha;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.0, d);
        gl_FragColor = vec4(uColor, a * a * vAlpha);
        #include <colorspace_fragment>
      }
    `,
  })
}
