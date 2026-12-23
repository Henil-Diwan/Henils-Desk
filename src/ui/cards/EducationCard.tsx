import { useState } from 'react'
import { education, testScores, type EducationId } from '../../data/resume'
import { Icon } from '../icons'

export function EducationCard({ id }: { id: EducationId }) {
  // Keyed by `id` in DetailCard, so opening another school resets which one is expanded.
  const [open, setOpen] = useState<EducationId | null>(id)
  return (
    <>
      <div>
        {education.map((e) => {
          const isOpen = open === e.id
          return (
            <div className="acc" data-open={isOpen} key={e.id}>
              <button
                type="button"
                className="acc__head"
                aria-expanded={isOpen}
                onClick={() => setOpen(isOpen ? null : e.id)}
              >
                <span className="icon-tile">
                  <Icon name="graduation" size={18} />
                </span>
                <span className="row__main">
                  <span className="row__title">{e.shortName}</span>
                  <span className="row__sub">{e.degree.split(',')[0]}</span>
                </span>
                {e.current ? (
                  <span className="pill pill--green pill--live">Current</span>
                ) : (
                  e.gpa && <span className="pill pill--blue">{e.gpa.split('/')[0]}</span>
                )}
                <Icon name="chevronRight" size={16} className="chev" />
              </button>
              {isOpen && (
                <div className="acc__body">
                  <dl className="kv">
                    <div>
                      <dt>School</dt>
                      <dd>{e.school}</dd>
                    </div>
                    <div>
                      <dt>Dates</dt>
                      <dd>
                        {e.start} – {e.end}
                      </dd>
                    </div>
                    <div>
                      <dt>Location</dt>
                      <dd>{e.location}</dd>
                    </div>
                    {e.gpa && (
                      <div>
                        <dt>CGPA</dt>
                        <dd>{e.gpa}</dd>
                      </div>
                    )}
                  </dl>
                  {e.notes.length > 0 && (
                    <ul className="bullets">
                      {e.notes.map((n) => (
                        <li key={n}>{n}</li>
                      ))}
                    </ul>
                  )}
                  {e.link && (
                    <a className="link" href={e.link.url} target="_blank" rel="noreferrer">
                      {e.link.label}
                    </a>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>
      <div>
        <h3 className="section-title">Test scores</h3>
        <div className="mini-stats">
          {testScores.map((t) => (
            <div className="mini-stat" key={t.name}>
              <span className="label">{t.name}</span>
              <strong>{t.score}</strong>
              {t.detail && <span className="label">{t.detail}</span>}
            </div>
          ))}
        </div>
      </div>
    </>
  )
}
