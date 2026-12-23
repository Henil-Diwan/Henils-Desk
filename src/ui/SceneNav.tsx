import { useEffect } from 'react'
import { objectLabel, sceneObjects } from '../data/objects'
import { useAppStore } from '../state/store'
import { activate } from '../three/interaction/activation'

/**
 * Keyboard and screen-reader path into the 3D room: one visually hidden
 * button per object, in Tab order. Focus shows the object's outline and
 * label in the scene (the visible focus ring); Enter opens it; Esc closes.
 */
export function SceneNav() {
  const selectedId = useAppStore((s) => s.selectedId)
  const setFocused = useAppStore((s) => s.setFocused)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') useAppStore.getState().select(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <nav className="scene-nav" aria-label="Objects in the room">
      {sceneObjects.map((o) => (
        <button
          key={o.id}
          type="button"
          className="visually-hidden"
          aria-pressed={selectedId === o.id}
          onFocus={() => setFocused(o.id)}
          onBlur={() => setFocused(null)}
          onClick={() => activate(o.id)}
        >
          {objectLabel(o)}
        </button>
      ))}
    </nav>
  )
}
