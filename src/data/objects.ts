// The clickable objects in the room: what each is called and which card it opens.
// Array order is the keyboard Tab order. Edit names freely; the scene reads them from here.
import type { CardRef } from './cards'
import { education, experience, publications } from './resume'

export interface SceneObject {
  id: string
  /** What the thing is, e.g. "Laptop". */
  name: string
  /** The resume section it opens, e.g. "Projects". */
  section: string
  card: CardRef
}

const edu = (id: 'ucla' | 'vit' | 'iitm', name: string): SceneObject => ({
  id: `edu-${id}`,
  name,
  section: education.find((e) => e.id === id)?.shortName ?? 'Education',
  card: { kind: 'education', id },
})

export const sceneObjects: SceneObject[] = [
  { id: 'laptop', name: 'Laptop', section: 'Projects', card: { kind: 'projects' } },
  { id: 'monitor', name: 'Terminal', section: 'About me', card: { kind: 'about' } },
  ...experience.map<SceneObject>((x) => ({
    id: `badge-${x.id}`,
    name: `${x.shortName} badge`,
    section: 'Experience',
    card: { kind: 'experience', id: x.id },
  })),
  edu('ucla', 'Pennant'),
  edu('vit', 'Diploma'),
  edu('iitm', 'Diploma'),
  { id: 'scores', name: 'Score report', section: 'Test scores', card: { kind: 'scores' } },
  ...publications.slice(0, 3).map<SceneObject>((p) => ({
    id: `pub-${p.id}`,
    name: p.shortTitle,
    section: 'Publication',
    card: { kind: 'publication', id: p.id },
  })),
  { id: 'certs', name: 'Pinboard', section: 'Certifications', card: { kind: 'certifications' } },
  { id: 'skills', name: 'Sticky notes', section: 'Skills', card: { kind: 'skills' } },
  { id: 'phone', name: 'Phone', section: 'Contact', card: { kind: 'contact' } },
  { id: 'cube', name: "Rubik's cube", section: 'Interests', card: { kind: 'interests' } },
  { id: 'karate', name: 'Black belt', section: 'Karate', card: { kind: 'karate' } },
  { id: 'notebook', name: 'Notebook', section: 'Leadership', card: { kind: 'leadership' } },
  { id: 'window', name: 'Window', section: 'My journey', card: { kind: 'journey' } },
]

export const objectById = (id: string | null) =>
  id ? sceneObjects.find((o) => o.id === id) : undefined

export const objectLabel = (o: SceneObject) => `${o.name} · ${o.section}`

/** Two card refs point at the same card (same kind, same id or both without one). */
export const sameCard = (a: CardRef | null, b: CardRef | null) =>
  !!a && !!b && a.kind === b.kind && ('id' in a ? a.id : undefined) === ('id' in b ? b.id : undefined)

/**
 * The room object a card belongs to, so opening a card from a panel also
 * flies the camera there. Objects whose card has no id (the laptop) match
 * every card of that kind, e.g. one project's detail.
 */
export function objectForCard(card: CardRef | null): SceneObject | undefined {
  if (!card) return undefined
  return (
    sceneObjects.find((o) => sameCard(o.card, card)) ??
    sceneObjects.find((o) => o.card.kind === card.kind && !('id' in o.card && o.card.id))
  )
}
