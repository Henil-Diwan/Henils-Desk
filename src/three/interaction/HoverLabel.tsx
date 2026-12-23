import { Html } from '@react-three/drei'
import { objectById } from '../../data/objects'
import { useActiveId } from '../../state/store'
import { ANCHORS } from '../layout'

/** One floating label over the hovered, focused or selected object. */
export function HoverLabel() {
  const id = useActiveId()
  const obj = objectById(id)
  const anchor = id ? ANCHORS[id] : undefined
  if (!obj || !anchor) return null
  return (
    <Html position={anchor.label} center zIndexRange={[10, 0]} style={{ pointerEvents: 'none' }}>
      <div className="hover-label" aria-hidden="true">
        <span className="hover-label__name">{obj.name}</span>
        <span className="hover-label__section">{obj.section}</span>
      </div>
    </Html>
  )
}
