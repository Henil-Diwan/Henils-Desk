import { useEffect } from 'react'
import {
  about,
  certifications,
  education,
  experience,
  interests,
  karate,
  leadership,
  profile,
  projects,
  publications,
  resumePdf,
  skills,
  testScores,
} from '../data/resume'
import { Icon } from './icons'

/** `/#resume`: the whole resume as one readable page, for recruiters and screen readers. */
export function ResumePage() {
  useEffect(() => {
    const prev = document.title
    document.title = `${profile.name} — Resume`
    window.scrollTo(0, 0)
    return () => {
      document.title = prev
    }
  }, [])

  return (
    <div className="resume-page ui">
      <nav className="resume-nav" aria-label="Page">
        <a className="btn" href="#">
          <Icon name="chevronLeft" size={16} /> Back to the desk
        </a>
        <a className="btn btn--primary" href={resumePdf} download>
          <Icon name="download" size={16} /> Download PDF
        </a>
      </nav>

      <main className="resume">
        <header className="resume__header">
          <h1>{profile.name}</h1>
          <p className="resume__title">
            {profile.title} · {profile.location}
          </p>
          <ul className="resume__contact">
            <li>
              <a href={`mailto:${profile.email}`}>{profile.email}</a>
            </li>
            <li>
              <a href={profile.links.linkedin.url}>{profile.links.linkedin.label}</a>
            </li>
            <li>
              <a href={profile.links.github.url}>{profile.links.github.label}</a>
            </li>
            <li>
              <a href={profile.links.site.url}>{profile.links.site.label}</a>
            </li>
          </ul>
          <p className="resume__about">{about}</p>
        </header>

        <section aria-labelledby="r-edu">
          <h2 id="r-edu">Education</h2>
          {education.map((e) => (
            <article className="resume__item" key={e.id}>
              <div className="resume__line">
                <h3>{e.school}</h3>
                <span>{e.location}</span>
              </div>
              <div className="resume__line resume__sub">
                <span>
                  {e.degree}
                  {e.gpa ? `; CGPA ${e.gpa}` : ''}
                </span>
                <span>
                  {e.start} – {e.end}
                </span>
              </div>
              {e.notes.length > 0 && (
                <ul>
                  {e.notes.map((n) => (
                    <li key={n}>{n}</li>
                  ))}
                </ul>
              )}
            </article>
          ))}
          <p>
            <strong>Test scores:</strong>{' '}
            {testScores.map((t) => `${t.name} ${t.score}${t.detail ? ` (${t.detail})` : ''}`).join('; ')}
          </p>
        </section>

        <section aria-labelledby="r-exp">
          <h2 id="r-exp">Experience</h2>
          {experience.map((x) => (
            <article className="resume__item" key={x.id}>
              <div className="resume__line">
                <h3>
                  {x.company}
                  {x.link && (
                    <>
                      {' '}
                      · <a href={x.link.url}>{x.link.label}</a>
                    </>
                  )}
                </h3>
                <span>{x.location}</span>
              </div>
              <div className="resume__line resume__sub">
                <span>{x.role}</span>
                <span>{x.terms.map((t) => `${t.start} – ${t.end}`).join('; ')}</span>
              </div>
              <ul>
                {x.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            </article>
          ))}
        </section>

        <section aria-labelledby="r-proj">
          <h2 id="r-proj">Projects</h2>
          {projects.map((p) => (
            <article className="resume__item" key={p.id}>
              <div className="resume__line">
                <h3>
                  {p.name} <span className="resume__tech">| {p.tech.join(', ')}</span>
                </h3>
                <span className="resume__links">
                  {p.live && <a href={p.live}>Live</a>}
                  {p.npm && <a href={p.npm}>npm</a>}
                  {p.github && <a href={p.github}>GitHub</a>}
                </span>
              </div>
              <ul>
                {p.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            </article>
          ))}
        </section>

        <section aria-labelledby="r-pub">
          <h2 id="r-pub">Publications</h2>
          <ul>
            {publications.map((p) => (
              <li key={p.id}>
                <a href={p.url}>{p.title}</a>. {p.venue}, {p.date}.
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="r-skills">
          <h2 id="r-skills">Technical skills</h2>
          <dl className="resume__skills">
            {skills.map((g) => (
              <div key={g.id}>
                <dt>{g.name}</dt>
                <dd>{g.items.join(', ')}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section aria-labelledby="r-cert">
          <h2 id="r-cert">Certifications</h2>
          <ul>
            {certifications.map((c) => (
              <li key={c.id}>
                {c.url ? <a href={c.url}>{c.name}</a> : c.name}, {c.issuer}
                {c.year ? ` (${c.year})` : ''}
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="r-lead">
          <h2 id="r-lead">Leadership, activities and interests</h2>
          <ul>
            {leadership.map((l) => (
              <li key={l.id}>
                <strong>
                  {l.role}, {l.org}
                </strong>
                {l.start ? ` (${l.start} – ${l.end})` : ''}. {l.summary}.
              </li>
            ))}
            <li>
              <strong>Karate:</strong> {karate.belt}, {karate.association}; {karate.medal}.
            </li>
            <li>
              <strong>Interests:</strong> {interests.map((i) => (i.id === 'cubing' ? `Rubik's cubes (${i.role}, ${i.org})` : i.summary.toLowerCase())).join('; ')}.
            </li>
          </ul>
        </section>
      </main>
    </div>
  )
}
