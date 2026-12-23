import type { EducationId, ExperienceId } from './resume'

/** Addresses one detail card. Objects, the timeline, tabs and search all open cards through this. */
export type CardRef =
  | { kind: 'projects'; id?: string }
  | { kind: 'about' }
  | { kind: 'experience'; id: ExperienceId }
  | { kind: 'education'; id: EducationId }
  | { kind: 'scores' }
  | { kind: 'publication'; id: string }
  | { kind: 'certifications' }
  | { kind: 'skills' }
  | { kind: 'interests' }
  | { kind: 'karate' }
  | { kind: 'leadership' }
  | { kind: 'contact' }
  | { kind: 'journey' }
