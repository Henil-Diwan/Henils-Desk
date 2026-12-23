import { experience, type ExperienceId } from '../../data/resume'
import { useAppStore } from '../../state/store'
import { Icon, type IconName } from '../icons'

const TRACK: { label: string; icon: IconName; state: 'done' | 'current' | 'todo' }[] = [
  { label: 'Picked', icon: 'package', state: 'done' },
  { label: 'Loaded', icon: 'layers', state: 'done' },
  { label: 'In transit', icon: 'truck', state: 'current' },
  { label: 'Delivered', icon: 'check', state: 'todo' },
]

/** WareTrack-style shipment tracker: a nod to the Freight Tracking platform. */
export function ShipmentTracker() {
  return (
    <figure style={{ margin: 0 }}>
      <div className="tracker" role="img" aria-label="Shipment tracker: picked, loaded, in transit, delivery pending">
        {TRACK.map((s) => (
          <div key={s.label} className={`tracker__step ${s.state === 'todo' ? 'tracker__step--todo' : ''}`}>
            <span className={`dot ${s.state === 'todo' ? 'dot--todo' : ''} ${s.state === 'current' ? 'dot--current' : ''}`}>
              <Icon name={s.icon} size={15} />
            </span>
            {s.label}
          </div>
        ))}
      </div>
      <figcaption className="label" style={{ marginTop: 6 }}>
        The kind of tracking view I helped build for Digipro's Freight Tracking platform.
      </figcaption>
    </figure>
  )
}

export function ExperienceCard({ id }: { id: ExperienceId }) {
  const openCard = useAppStore((s) => s.openCard)
  const job = experience.find((x) => x.id === id)
  if (!job) return null
  const others = experience.filter((x) => x.id !== id)
  return (
    <>
      <div className="row-pills">
        {job.terms.map((t) => (
          <span className="pill pill--blue" key={t.start}>
            {t.start} – {t.end}
          </span>
        ))}
        <span className="pill">{job.location}</span>
      </div>
      {id === 'digipro' && <ShipmentTracker />}
      <ul className="bullets">
        {job.bullets.map((b) => (
          <li key={b}>{b}</li>
        ))}
      </ul>
      {job.link && (
        <div className="links">
          <a className="btn btn--sm" href={job.link.url} target="_blank" rel="noreferrer">
            <Icon name="external" size={15} /> {job.link.label}
          </a>
        </div>
      )}
      {others.length > 0 && (
        <div>
          <h3 className="section-title">Also</h3>
          <ul className="rows">
            {others.map((o) => (
              <li key={o.id}>
                <button type="button" className="row" onClick={() => openCard({ kind: 'experience', id: o.id })}>
                  <span className="icon-tile">
                    <Icon name="briefcase" size={17} />
                  </span>
                  <span className="row__main">
                    <span className="row__title">{o.shortName}</span>
                    <span className="row__sub">{o.role}</span>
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
