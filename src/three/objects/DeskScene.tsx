import { Steam } from '../effects/Steam'
import { WindowLight } from '../effects/WindowLight'
import { HoverLabel } from '../interaction/HoverLabel'
import { PLACE } from '../layout'
import { Occluder } from '../interaction/Occluder'
import { Badges } from './Badges'
import { Bookshelf } from './Bookshelf'
import { DeskLamp, Mug, Speaker } from './DeskDecor'
import { Chair, Desk, Plant, Rug } from './Furniture'
import { Laptop } from './Laptop'
import { Monitor } from './Monitor'
import { Phone } from './Phone'
import { Pinboard } from './Pinboard'
import { RubiksCube } from './RubiksCube'
import { ScoreFrame } from './ScoreFrame'
import { Karate, Notebook, WallClock } from './SmallThings'
import { WallEducation } from './WallEducation'

/** Everything in the room. Positions come from layout.ts. */
export function DeskScene() {
  return (
    <>
      <Occluder>
        <Desk />
        <Chair />
        <Rug />
        <Plant />
        <DeskLamp />
        <Mug />
        <Speaker />
        <WallClock />
      </Occluder>

      {/* Interactive, roughly in Tab order */}
      <Laptop />
      <Monitor />
      <Badges />
      <WallEducation />
      <ScoreFrame />
      <Bookshelf />
      <Pinboard />
      <Phone />
      <RubiksCube />
      <Karate />
      <Notebook />

      {/* Ambient effects (not interactive) */}
      <Steam position={[PLACE.mug.p[0], PLACE.mug.p[1] + 0.27, PLACE.mug.p[2]]} />
      <WindowLight />

      <HoverLabel />
    </>
  )
}
