// Some objects do something before their card opens (the Rubik's cube solves
// itself). They register a handler here; everything else just selects.
import { useAppStore } from '../../state/store'
import { reducedMotion } from '../motion'

type Handler = (open: () => void) => void
const handlers = new Map<string, Handler>()

export function registerActivation(id: string, handler: Handler) {
  handlers.set(id, handler)
  return () => {
    if (handlers.get(id) === handler) handlers.delete(id)
  }
}

/** Click or Enter on a room object. Toggles off if it's already selected. */
export function activate(id: string) {
  const { selectedId, select } = useAppStore.getState()
  if (selectedId === id) return select(null)
  const handler = handlers.get(id)
  if (!handler || reducedMotion()) return select(id)
  handler(() => select(id))
}
