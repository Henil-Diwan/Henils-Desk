import { useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { certifications, projects, skills } from '../data/resume'
import { useAppStore } from '../state/store'
import { Icon, type IconName } from './icons'
import { TimelineList } from './Timeline'

export type TabId = 'timeline' | 'projects' | 'skills' | 'certs'

interface RowProps {
  icon: IconName
  title: string
  sub: string
  pill?: ReactNode
  onClick: () => void
}

function Row({ icon, title, sub, pill, onClick }: RowProps) {
  return (
    <li>
      <button type="button" className="row" onClick={onClick}>
        <span className="icon-tile">
          <Icon name={icon} size={17} />
        </span>
        <span className="row__main">
          <span className="row__title">{title}</span>
          <span className="row__sub">{sub}</span>
        </span>
        {pill}
        <Icon name="chevronRight" size={16} className="chev" />
      </button>
    </li>
  )
}

function TabContent({ tab }: { tab: TabId }) {
  const openCard = useAppStore((s) => s.openCard)
  if (tab === 'timeline') return <TimelineList />
  if (tab === 'projects')
    return (
      <ul className="rows">
        {projects.map((p) => (
          <Row
            key={p.id}
            icon="code"
            title={p.name}
            sub={p.tech.slice(0, 3).join(' · ')}
            pill={p.numbers[0] && <span className="pill pill--blue">{p.numbers[0].value}</span>}
            onClick={() => openCard({ kind: 'projects', id: p.id })}
          />
        ))}
      </ul>
    )
  if (tab === 'skills')
    return (
      <ul className="rows">
        {skills.map((g) => (
          <Row
            key={g.id}
            icon="layers"
            title={g.name}
            sub={g.items.join(', ')}
            pill={<span className="pill">{g.items.length}</span>}
            onClick={() => openCard({ kind: 'skills' })}
          />
        ))}
      </ul>
    )
  return (
    <ul className="rows">
      {certifications.map((c) => (
        <Row
          key={c.id}
          icon="award"
          title={c.name}
          sub={c.issuer}
          pill={c.year && <span className="pill pill--green">{c.year}</span>}
          onClick={() => openCard({ kind: 'certifications' })}
        />
      ))}
    </ul>
  )
}

const LABELS: Record<TabId, string> = {
  timeline: 'Timeline',
  projects: 'Projects',
  skills: 'Skills',
  certs: 'Certifications',
}
const COUNTS: Partial<Record<TabId, number>> = {
  projects: projects.length,
  skills: skills.length,
  certs: certifications.length,
}

/** Segmented tabs with arrow-key navigation, shared by the desktop panel and the phone sheet. */
export function Tabs({
  tabs,
  id,
  labels = {},
}: {
  tabs: TabId[]
  id: string
  /** Shorter labels where space is tight (the phone sheet). */
  labels?: Partial<Record<TabId, string>>
}) {
  const [tab, setTab] = useState<TabId>(tabs[0]!)
  const refs = useRef<Partial<Record<TabId, HTMLButtonElement | null>>>({})

  const onKey = (e: KeyboardEvent) => {
    const i = tabs.indexOf(tab)
    const next = e.key === 'ArrowRight' ? tabs[(i + 1) % tabs.length] : e.key === 'ArrowLeft' ? tabs[(i - 1 + tabs.length) % tabs.length] : undefined
    if (!next) return
    e.preventDefault()
    setTab(next)
    refs.current[next]?.focus()
  }

  return (
    <>
      <div className="segmented tablist" role="tablist" aria-label="Lists" onKeyDown={onKey}>
        {tabs.map((t) => (
          <button
            key={t}
            ref={(el) => {
              refs.current[t] = el
            }}
            type="button"
            role="tab"
            id={`${id}-tab-${t}`}
            aria-selected={tab === t}
            aria-controls={`${id}-panel`}
            tabIndex={tab === t ? 0 : -1}
            onClick={() => setTab(t)}
          >
            {labels[t] ?? LABELS[t]}
            {COUNTS[t] !== undefined && <span className="count">{COUNTS[t]}</span>}
          </button>
        ))}
      </div>
      <div className="tabs-panel__list" role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-tab-${tab}`}>
        <TabContent tab={tab} />
      </div>
    </>
  )
}

/** Desktop bottom-right panel. */
export function TabsPanel() {
  return (
    <section className="tabs-panel panel" aria-label="Projects, skills and certifications">
      <Tabs tabs={['projects', 'skills', 'certs']} id="desk-tabs" />
    </section>
  )
}
