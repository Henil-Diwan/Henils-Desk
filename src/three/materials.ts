import { MeshBasicMaterial, MeshStandardMaterial, type Texture } from 'three'

/** Shared by every merged model: color comes from the vertices. */
export const bodyMaterial = new MeshStandardMaterial({ vertexColors: true, roughness: 0.78 })

/** Printed surfaces (paper, labels, spines) that should take light like the rest of the room. */
export function printMaterial(map: Texture, transparent = false) {
  return new MeshStandardMaterial({ map, roughness: 0.85, transparent, alphaTest: transparent ? 0.02 : 0 })
}

/** Screens: unlit so they read as self-lit, and untouched by tone mapping. */
export function screenMaterial(map: Texture) {
  return new MeshBasicMaterial({ map, toneMapped: false })
}
