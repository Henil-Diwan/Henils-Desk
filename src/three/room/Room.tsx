import { BlobShadow } from '../BlobShadow'
import { Occluder } from '../interaction/Occluder'
import { ROOM } from '../dims'
import { Floor } from './Floor'
import { Walls } from './Walls'
import { Window } from './Window'

const SLAB_BOTTOM = -(ROOM.floorThickness + ROOM.baseThickness)

export function Room() {
  return (
    <group>
      <Occluder>
        <Floor />
        <Walls />
      </Occluder>
      <Window />
      {/* Soft shadow below the slab so the room floats above the page. */}
      <BlobShadow
        width={ROOM.width}
        depth={ROOM.depth}
        spread={2.4}
        radius={0.6}
        opacity={0.22}
        position={[0, SLAB_BOTTOM - 1.2, 0]}
      />
    </group>
  )
}
