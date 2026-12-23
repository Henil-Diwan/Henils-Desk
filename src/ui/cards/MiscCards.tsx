// Smaller card bodies: about, publications, certifications, skills, interests,
// karate, leadership, journey, and the overview shown when nothing is open.
import {
  about,
  certifications,
  education,
  interests,
  journey,
  karate,
  leadership,
  profile,
  projects,
  publications,
  resumePdf,
  skills,
  testScores,
  type Certification,
} from '../../data/resume'
import { useAppStore } from '../../state/store'
import { useCopy } from '../hooks'
import { Icon } from '../icons'

export function AboutCard() {
  const { copied, copy } = useCopy()
  const cli = projects.find((p) => p.npm)
  return (
    <>
      <div className="terminal">
        <div>
          <span className="prompt">$</span> npx henil-resume
        </div>
        <div className="dim" style={{ marginTop: 6 }}>
          {profile.name} · {profile.title}
        </div>
        <p style={{ marginTop: 10 }}>{about}</p>
      </div>
      <div className="links">
        <button type="button" className="btn btn--sm" onClick={() => copy('cmd', 'npx henil-resume')}>
          <Icon name={copied ? 'check' : 'copy'} size={15} /> {copied ? 'Copied' : 'Copy command'}
        </button>
        {cli?.npm && (
          <a className="btn btn--sm" href={cli.npm} target="_blank" rel="noreferrer">
            <Icon name="external" size={15} /> npm package
          </a>
        )}
      </div>
    </>
  )
}

export function PublicationCard({ id }: { id: string }) {
  const openCard = useAppStore((s) => s.openCard)
  const pub = publications.find((p) => p.id === id) ?? publications[0]
  if (!pub) return null
  const others = publications.filter((p) => p.id !== pub.id)
  return (
    <>
      <h3 style={{ margin: 0, fontSize: 15, lineHeight: 1.4 }}>{pub.title}</h3>
      <div className="row-pills">
        <span className="pill pill--blue">{pub.venue}</span>
        <span className="pill">{pub.date}</span>
      </div>
      <div className="links">
        <a className="btn btn--primary btn--sm" href={pub.url} target="_blank" rel="noreferrer">
          <Icon name="external" size={15} /> Read the paper
        </a>
      </div>
      {others.length > 0 && (
        <div>
          <h3 className="section-title">More publications</h3>
          <ul className="rows">
            {others.map((p) => (
              <li key={p.id}>
                <button type="button" className="row" onClick={() => openCard({ kind: 'publication', id: p.id })}>
                  <span className="icon-tile">
                    <Icon name="book" size={17} />
                  </span>
                  <span className="row__main">
                    <span className="row__title">{p.shortTitle}</span>
                    <span className="row__sub">
                      {p.venue} · {p.date}
                    </span>
                  </span>
                  <Icon name="chevronRight" size={16} className="chev" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  )
}

const CERT_GROUPS: { name: string; kinds: Certification['kind'][] }[] = [
  { name: 'Cloud', kinds: ['aws', 'azure', 'gcp'] },
  { name: 'AI & data', kinds: ['other'] },
]

export function CertificationsCard() {
  return (
    <>
      {CERT_GROUPS.map((g) => {
        const list = certifications.filter((c) => g.kinds.includes(c.kind))
        if (!list.length) return null
        return (
          <div key={g.name}>
            <h3 className="section-title">{g.name}</h3>
            <ul className="rows">
              {list.map((c) => (
                <li key={c.id} className="row" style={{ cursor: 'default' }}>
                  <span className="icon-tile">
                    <Icon name="award" size={17} />
                  </span>
                  <span className="row__main">
                    <span className="row__title">{c.name}</span>
                    <span className="row__sub">{c.issuer}</span>
                  </span>
                  {c.year && <span className="pill pill--green">{c.year}</span>}
                  {c.url && (
                    <a className="icon-btn" href={c.url} target="_blank" rel="noreferrer" aria-label={`Open ${c.name}`}>
                      <Icon name="external" size={16} />
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )
      })}
    </>
  )
}

export function SkillsCard() {
  return (
    <>
      {skills.map((g) => (
        <div key={g.id}>
          <h3 className="section-title">{g.name}</h3>
          <div className="tags">
            {g.items.map((s) => (
              <span className="pill pill--blue" key={s}>
                {s}
              </span>
            ))}
          </div>
        </div>
      ))}
    </>
  )
}

export function InterestsCard() {
  return (
    <ul className="rows">
      {interests.map((i) => (
        <li key={i.id} className="row" style={{ cursor: 'default' }}>
          <span className="icon-tile">
            <Icon name={i.id === 'cubing' ? 'cube' : 'book'} size={17} />
          </span>
          <span className="row__main">
            <span className="row__title">{i.org}</span>
            <span className="row__sub">{i.id === 'reading' ? i.summary : `${i.role} · ${i.summary}`}</span>
          </span>
        </li>
      ))}
    </ul>
  )
}

export function KarateCard() {
  return (
    <>
      <div className="mini-stats">
        <div className="mini-stat">
          <span className="label">Rank</span>
          <strong>{karate.belt}</strong>
        </div>
        <div className="mini-stat">
          <span className="label">Competition</span>
          <strong>{karate.medal}</strong>
        </div>
      </div>
      <p className="label">{karate.association}</p>
    </>
  )
}

export function LeadershipCard() {
  return (
    <ul className="rows">
      {leadership.map((l) => (
        <li key={l.id} className="row" style={{ cursor: 'default', alignItems: 'flex-start', paddingTop: 10, paddingBottom: 10 }}>
          <span className="icon-tile">
            <Icon name={l.id === 'red-cross' || l.id === 'volunteering' ? 'heart' : l.id === 'blog' ? 'file' : 'sparkle'} size={17} />
          </span>
          <span className="row__main">
            <span className="row__title">{l.role}</span>
            <span className="row__sub">{l.org}</span>
            <span className="label" style={{ display: 'block', marginTop: 4, whiteSpace: 'normal' }}>
              {l.summary}
            </span>
          </span>
          {l.start && <span className="pill">{l.start.split(' ')[1]}</span>}
        </li>
      ))}
    </ul>
  )
}

export function JourneyCard() {
  return (
    <ol className="stops">
      {journey.map((j, i) => {
        const last = i === journey.length - 1
        return (
          <li key={j.city}>
            <span className={`dot ${last ? 'dot--current' : ''}`}>
              <Icon name={last ? 'pin' : 'check'} size={14} />
            </span>
            <span style={{ paddingTop: 5 }}>
              <span className="row__title">{j.city}</span>
              {j.what && <span className="row__sub">{j.what}</span>}
              {j.when && <span className="label">{j.when}</span>}
            </span>
          </li>
        )
      })}
    </ol>
  )
}

/** Shown in the right panel when nothing is open (desktop). */
export function OverviewCard() {
  const openCard = useAppStore((s) => s.openCard)
  const ucla = education.find((e) => e.current)
  return (
    <>
      <div className="row-pills">
        {ucla && <span className="pill pill--green pill--live">{ucla.shortName} · M.S. CS</span>}
        <span className="pill">{profile.location}</span>
      </div>
      <p>{about}</p>
      <div className="mini-stats">
        <div className="mini-stat">
          <span className="label">Projects</span>
          <strong>{projects.length}</strong>
        </div>
        <div className="mini-stat">
          <span className="label">Papers</span>
          <strong>{publications.length}</strong>
        </div>
        <div className="mini-stat">
          <span className="label">Certifications</span>
          <strong>{certifications.length}</strong>
        </div>
      </div>
      <div className="links">
        <button type="button" className="btn btn--primary btn--sm" onClick={() => openCard({ kind: 'contact' })}>
          <Icon name="mail" size={15} /> Contact
        </button>
        <a className="btn btn--sm" href={resumePdf} download>
          <Icon name="download" size={15} /> Resume PDF
        </a>
      </div>
      <p className="label">Click anything on the desk to open it.</p>
    </>
  )
}

export function ScoresCard() {
  const openCard = useAppStore((s) => s.openCard)
  return (
    <>
      <div className="mini-stats">
        {testScores.map((t) => {
          const [score, out] = t.score.split('/')
          return (
            <div className="mini-stat" key={t.name}>
              <span className="label">{t.name}</span>
              <strong className="big-number" style={{ fontSize: 24 }}>
                {score}
                {out && <span className="muted" style={{ fontSize: 14, fontWeight: 500 }}> / {out}</span>}
              </strong>
            </div>
          )
        })}
      </div>
      {testScores
        .filter((t) => t.detail)
        .map((t) => (
          <div key={t.name}>
            <h3 className="section-title">{t.name} sections</h3>
            <dl className="kv">
              {t.detail!.split(' · ').map((part) => {
                const i = part.lastIndexOf(' ')
                return (
                  <div key={part}>
                    <dt>{part.slice(0, i)}</dt>
                    <dd>{part.slice(i + 1)}</dd>
                  </div>
                )
              })}
            </dl>
          </div>
        ))}
      <button type="button" className="back" onClick={() => openCard({ kind: 'education', id: 'ucla' })}>
        Education <Icon name="chevronRight" size={16} />
      </button>
    </>
  )
}
