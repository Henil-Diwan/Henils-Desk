import { useEffect, useRef, type ReactNode } from 'react'
import type { CardRef } from '../data/cards'
import { objectForCard, objectLabel } from '../data/objects'
import {
  certifications,
  education,
  experience,
  journey,
  karate,
  leadership,
  profile,
  projects,
  publications,
  skills,
  testScores,
} from '../data/resume'
import { useAppStore } from '../state/store'
import { ContactCard } from './cards/ContactCard'
import { EducationCard } from './cards/EducationCard'
import { ExperienceCard } from './cards/ExperienceCard'
import {
  AboutCard,
  CertificationsCard,
  InterestsCard,
  JourneyCard,
  KarateCard,
  LeadershipCard,
  OverviewCard,
  PublicationCard,
  ScoresCard,
  SkillsCard,
} from './cards/MiscCards'
import { ProjectsCard } from './cards/ProjectsCard'
import { Icon, type IconName } from './icons'

interface Meta {
  icon: IconName
  title: string
  sub: string
}

function cardMeta(card: CardRef): Meta {
  switch (card.kind) {
    case 'projects': {
      const p = card.id ? projects.find((x) => x.id === card.id) : undefined
      return p
        ? { icon: 'code', title: p.name, sub: p.tech.join(' · ') }
        : { icon: 'code', title: 'Projects', sub: `${projects.length} projects across AI, web and data` }
    }
    case 'about':
      return { icon: 'terminal', title: 'About me', sub: 'My resume, as a command' }
    case 'experience': {
      const j = experience.find((x) => x.id === card.id)
      return { icon: 'briefcase', title: j?.company ?? 'Experience', sub: j?.role ?? '' }
    }
    case 'education':
      return { icon: 'graduation', title: 'Education', sub: education.map((e) => e.shortName).join(', ') }
    case 'publication':
      return { icon: 'book', title: 'Publications', sub: `${publications.length} papers` }
    case 'scores':
      return { icon: 'chart', title: 'Test scores', sub: testScores.map((t) => t.name).join(' · ') }
    case 'certifications':
      return { icon: 'award', title: 'Certifications', sub: `${certifications.length} certifications` }
    case 'skills':
      return { icon: 'layers', title: 'Skills', sub: `${skills.length} groups` }
    case 'interests':
      return { icon: 'cube', title: 'Interests', sub: 'Away from the keyboard' }
    case 'karate':
      return { icon: 'medal', title: 'Karate', sub: karate.belt }
    case 'leadership':
      return { icon: 'heart', title: 'Leadership & volunteering', sub: `${leadership.length} roles` }
    case 'contact':
      return { icon: 'mail', title: 'Contact', sub: profile.location }
    case 'journey':
      return {
        icon: 'plane',
        title: 'My journey',
        sub: `${journey[0]?.city ?? ''} → ${journey[journey.length - 1]?.city ?? ''} · ${journey.length} stops`,
      }
  }
}

function CardBody({ card }: { card: CardRef }): ReactNode {
  switch (card.kind) {
    case 'projects':
      return <ProjectsCard id={card.id} />
    case 'about':
      return <AboutCard />
    case 'experience':
      return <ExperienceCard id={card.id} />
    case 'education':
      return <EducationCard key={card.id} id={card.id} />
    case 'publication':
      return <PublicationCard id={card.id} />
    case 'scores':
      return <ScoresCard />
    case 'certifications':
      return <CertificationsCard />
    case 'skills':
      return <SkillsCard />
    case 'interests':
      return <InterestsCard />
    case 'karate':
      return <KarateCard />
    case 'leadership':
      return <LeadershipCard />
    case 'contact':
      return <ContactCard />
    case 'journey':
      return <JourneyCard />
  }
}

const cardKey = (c: CardRef | null) => (c ? `${c.kind}:${'id' in c ? (c.id ?? '') : ''}` : 'none')

/**
 * The open card's header and body. With nothing open, the overview (desktop
 * right panel) or nothing (phone sheet, which shows its own tabs).
 */
export function CardView({ showOverview = true }: { showOverview?: boolean }) {
  const card = useAppStore((s) => s.card)
  const closeCard = useAppStore((s) => s.closeCard)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const bodyRef = useRef<HTMLDivElement>(null)
  const key = cardKey(card)

  // New card: start at the top and move focus to its title for keyboard and
  // screen-reader users. Remember what opened it, so closing returns focus there.
  const first = useRef(true)
  const opener = useRef<HTMLElement | null>(null)
  const wasOpen = useRef(false)
  useEffect(() => {
    bodyRef.current?.scrollTo({ top: 0 })
    if (first.current) {
      first.current = false
      return
    }
    if (card) {
      if (!wasOpen.current) {
        const active = document.activeElement as HTMLElement | null
        opener.current = active && active !== document.body && !titleRef.current?.contains(active) ? active : null
      }
      wasOpen.current = true
      titleRef.current?.focus({ preventScroll: true })
      return
    }
    wasOpen.current = false
    // Closing: the same heading now shows the overview, so don't leave a focus ring on it.
    if (document.activeElement === titleRef.current) titleRef.current?.blur()
    const back = opener.current
    opener.current = null
    // Return focus only for keyboard users who came from a control that still exists.
    if (back?.isConnected && back.matches(':focus-visible, button, a, [role="tab"]') && !back.closest('.scene')) {
      back.focus({ preventScroll: true })
    }
  }, [key, card])

  if (!card && !showOverview) return null
  const obj = objectForCard(card)
  const meta: Meta = card
    ? cardMeta(card)
    : { icon: 'user', title: profile.name, sub: profile.title }

  return (
    <>
      <header className="detail__head">
        <span className="icon-tile icon-tile--lg">
          <Icon name={meta.icon} size={20} />
        </span>
        <div className="detail__titles">
          <div className="eyebrow">{obj ? objectLabel(obj) : 'Overview'}</div>
          <h2 className="detail__title" id="detail-title" ref={titleRef} tabIndex={-1}>
            {meta.title}
          </h2>
          <div className="detail__sub">{meta.sub}</div>
        </div>
        {card && (
          <button type="button" className="icon-btn" aria-label="Close" onClick={closeCard}>
            <Icon name="close" size={18} />
          </button>
        )}
      </header>
      <div className="detail__body" ref={bodyRef}>
        {card ? <CardBody card={card} /> : <OverviewCard />}
      </div>
    </>
  )
}

/** Desktop right-hand panel. */
export function DetailCard() {
  return (
    <section className="detail panel" aria-labelledby="detail-title">
      <CardView />
    </section>
  )
}
