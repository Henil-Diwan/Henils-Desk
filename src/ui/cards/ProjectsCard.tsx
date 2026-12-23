import { projects, type Project } from '../../data/resume'
import { useAppStore } from '../../state/store'
import { Icon } from '../icons'

function ProjectLinks({ p, small = true }: { p: Project; small?: boolean }) {
  const cls = `btn ${small ? 'btn--sm' : ''}`
  return (
    <div className="links">
      {p.github && (
        <a className={cls} href={p.github} target="_blank" rel="noreferrer">
          <Icon name="github" size={15} /> GitHub
        </a>
      )}
      {p.live && (
        <a className={cls} href={p.live} target="_blank" rel="noreferrer">
          <Icon name="external" size={15} /> Live
        </a>
      )}
      {p.npm && (
        <a className={cls} href={p.npm} target="_blank" rel="noreferrer">
          <Icon name="terminal" size={15} /> npm
        </a>
      )}
    </div>
  )
}

function Numbers({ p }: { p: Project }) {
  return (
    <span className="proj__numbers">
      {p.numbers.slice(0, 3).map((n) => (
        <span key={n.label}>
          <b>{n.value}</b> {n.label}
        </span>
      ))}
    </span>
  )
}

export function ProjectsCard({ id }: { id?: string }) {
  const openCard = useAppStore((s) => s.openCard)
  const project = id ? projects.find((p) => p.id === id) : undefined

  if (project) {
    return (
      <>
        <button type="button" className="back" onClick={() => openCard({ kind: 'projects' })}>
          <Icon name="chevronLeft" size={16} /> All projects
        </button>
        <p>{project.tagline}</p>
        <div className="mini-stats">
          {project.numbers.map((n) => (
            <div className="mini-stat" key={n.label}>
              <span className="label">{n.label}</span>
              <strong>{n.value}</strong>
            </div>
          ))}
        </div>
        <div className="tags">
          {project.tech.map((t) => (
            <span className="tag" key={t}>
              {t}
            </span>
          ))}
        </div>
        <ul className="bullets">
          {project.bullets.map((b) => (
            <li key={b}>{b}</li>
          ))}
        </ul>
        <ProjectLinks p={project} small={false} />
      </>
    )
  }

  return (
    <div className="proj-list">
      {projects.map((p) => (
        <article className="proj" key={p.id}>
          <button type="button" className="proj__main" onClick={() => openCard({ kind: 'projects', id: p.id })}>
            <span className="proj__top">
              <span className="proj__name">{p.name}</span>
              <Icon name="chevronRight" size={16} className="chev" />
            </span>
            <span className="proj__tagline">{p.tagline}</span>
            <Numbers p={p} />
            <span className="tags">
              {p.tech.slice(0, 4).map((t) => (
                <span className="tag" key={t}>
                  {t}
                </span>
              ))}
            </span>
          </button>
          <ProjectLinks p={p} />
        </article>
      ))}
    </div>
  )
}
