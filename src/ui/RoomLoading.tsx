import { useAppStore } from '../state/store'

/**
 * Shown in the room's place while the 3D code loads: a soft isometric outline
 * of the room. Fades out once the canvas is ready.
 */
export function RoomLoading() {
  const ready = useAppStore((s) => s.sceneReady)
  return (
    <div className="room-loading" data-ready={ready} aria-hidden={ready}>
      <svg viewBox="0 0 200 170" width="200" height="170" aria-hidden="true">
        {/* floor, back wall, side wall */}
        <path d="M100 150 L20 108 L100 66 L180 108 Z" />
        <path d="M100 66 L180 108 L180 40 L100 -2 Z" transform="translate(0 18)" />
        <path d="M100 66 L20 108 L20 40 L100 -2 Z" transform="translate(0 18)" />
      </svg>
      <p role="status">{ready ? '' : 'Setting up the desk…'}</p>
    </div>
  )
}
