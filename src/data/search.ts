// Everything the search box can find, built from resume.ts and objects.ts.
import type { CardRef } from './cards'
import { sceneObjects } from './objects'
import {
  certifications,
  education,
  experience,
  interests,
  leadership,
  projects,
  publications,
  skills,
  testScores,
} from './resume'

export type SearchKind = 'Project' | 'Skill' | 'Publication' | 'Certification' | 'Education' | 'Experience' | 'Section'

export interface SearchEntry {
  id: string
  title: string
  kind: SearchKind
  /** Shown under the title. */
  detail: string
  /** Extra words that match but aren't shown. */
  keywords: string
  card: CardRef
}

function buildIndex(): SearchEntry[] {
  const entries: SearchEntry[] = []
  for (const p of projects)
    entries.push({
      id: `project-${p.id}`,
      title: p.name,
      kind: 'Project',
      detail: p.tech.slice(0, 3).join(' · '),
      keywords: `${p.tagline} ${p.tech.join(' ')} ${p.bullets.join(' ')}`,
      card: { kind: 'projects', id: p.id },
    })
  for (const g of skills)
    for (const item of g.items)
      entries.push({
        id: `skill-${g.id}-${item}`,
        title: item,
        kind: 'Skill',
        detail: g.name,
        keywords: g.name,
        card: { kind: 'skills' },
      })
  for (const p of publications)
    entries.push({
      id: `pub-${p.id}`,
      title: p.shortTitle,
      kind: 'Publication',
      detail: `${p.venue} · ${p.date}`,
      keywords: p.title,
      card: { kind: 'publication', id: p.id },
    })
  for (const c of certifications)
    entries.push({
      id: `cert-${c.id}`,
      title: c.name,
      kind: 'Certification',
      detail: c.issuer,
      keywords: c.issuer,
      card: { kind: 'certifications' },
    })
  for (const e of education)
    entries.push({
      id: `edu-${e.id}`,
      title: e.shortName,
      kind: 'Education',
      detail: e.degree.split(',')[0] ?? e.degree,
      keywords: `${e.school} ${e.degree} ${e.location} ${e.notes.join(' ')}`,
      card: { kind: 'education', id: e.id },
    })
  for (const t of testScores)
    entries.push({
      id: `score-${t.name}`,
      title: `${t.name} ${t.score.split('/')[0]}`,
      kind: 'Education',
      detail: t.detail ?? t.score,
      keywords: `test scores ${t.score}`,
      card: { kind: 'scores' },
    })
  for (const x of experience)
    entries.push({
      id: `exp-${x.id}`,
      title: x.shortName,
      kind: 'Experience',
      detail: x.role,
      keywords: `${x.company} ${x.location} ${x.bullets.join(' ')}`,
      card: { kind: 'experience', id: x.id },
    })
  // Sections reached through room objects (contact, karate, journey…), plus activity names.
  const seen = new Set<string>()
  for (const o of sceneObjects) {
    if (seen.has(o.section) || ['projects', 'experience', 'education', 'publication', 'scores'].includes(o.card.kind)) continue
    seen.add(o.section)
    entries.push({ id: `section-${o.id}`, title: o.section, kind: 'Section', detail: o.name, keywords: o.name, card: o.card })
  }
  for (const a of [...leadership, ...interests])
    entries.push({
      id: `activity-${a.id}`,
      title: a.org,
      kind: 'Section',
      detail: a.role,
      keywords: a.summary,
      card: leadership.includes(a) ? { kind: 'leadership' } : { kind: 'interests' },
    })
  return entries
}

const INDEX = buildIndex()
const MAX_RESULTS = 7

/** Higher is better; 0 means no match. Title matches beat keyword matches. */
function score(e: SearchEntry, q: string): number {
  const title = e.title.toLowerCase()
  if (title === q) return 100
  if (title.startsWith(q)) return 80
  if (title.split(/[\s\-–·/().]+/).some((w) => w.startsWith(q))) return 65
  if (title.includes(q)) return 50
  const rest = `${e.detail} ${e.keywords}`.toLowerCase()
  if (rest.split(/[\s\-–·/(),.]+/).some((w) => w.startsWith(q))) return 30
  if (rest.includes(q)) return 15
  return 0
}

export function search(query: string): SearchEntry[] {
  const q = query.trim().toLowerCase()
  if (!q) return []
  return INDEX.map((e) => ({ e, s: score(e, q) }))
    .filter((r) => r.s > 0)
    .sort((a, b) => b.s - a.s)
    .slice(0, MAX_RESULTS)
    .map((r) => r.e)
}
