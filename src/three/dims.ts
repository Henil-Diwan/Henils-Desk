// Room dimensions in world units. Every object placement reads from here.
// Axes: +x right, +y up, +z toward the viewer. Back wall on −z, side wall on −x.

export const ROOM = {
  width: 10, // x
  depth: 7.5, // z
  wallHeight: 6.4,
  wallThickness: 0.35,
  floorThickness: 0.25, // oak floor plate
  baseThickness: 0.45, // darker slab underneath
  cornerRadius: 0.18,
} as const

export const HALF_W = ROOM.width / 2
export const HALF_D = ROOM.depth / 2

/** Inner faces of the walls. */
export const BACK_WALL_Z = -HALF_D + ROOM.wallThickness
export const SIDE_WALL_X = -HALF_W + ROOM.wallThickness

export const WINDOW = {
  centerX: 2.0,
  width: 3.0,
  height: 2.5,
  sill: 2.85, // y of bottom edge
  frame: 0.14,
} as const

/**
 * Depth of the sky behind the window: *inside* the back wall slab, just in
 * from its back face. Anything past the opening is enclosed by the opaque
 * wall, so it never shows from any camera angle; only the opening reveals it.
 */
export const SKY_Z = -HALF_D + 0.01

/** Bounding box used to fit the room to the viewport. */
export const ROOM_BOUNDS = {
  min: [-HALF_W, -(ROOM.floorThickness + ROOM.baseThickness), -HALF_D] as const,
  max: [HALF_W, ROOM.wallHeight, HALF_D] as const,
}
