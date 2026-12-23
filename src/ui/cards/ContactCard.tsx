import { profile } from '../../data/resume'
import { useCopy } from '../hooks'
import { Icon, type IconName } from '../icons'

const ROWS: { key: string; label: string; icon: IconName; value: string; href: string }[] = [
  { key: 'email', label: 'Email', icon: 'mail', value: profile.email, href: `mailto:${profile.email}` },
  { key: 'linkedin', label: 'LinkedIn', icon: 'linkedin', value: profile.links.linkedin.label, href: profile.links.linkedin.url },
  { key: 'github', label: 'GitHub', icon: 'github', value: profile.links.github.label, href: profile.links.github.url },
  { key: 'site', label: 'Website', icon: 'globe', value: profile.links.site.label, href: profile.links.site.url },
]

export function ContactCard() {
  const { copied, copy } = useCopy()
  return (
    <>
      <p>Copy any of these, or open them directly.</p>
      <div>
        {ROWS.map((r) => (
          <div className="contact-row" key={r.key}>
            <span className="icon-tile">
              <Icon name={r.icon} size={18} />
            </span>
            <span className="contact-row__text">
              <span className="label">{r.label}</span>
              <span className="contact-row__value">{r.value}</span>
            </span>
            <button
              type="button"
              className="icon-btn"
              aria-label={`Copy ${r.label}`}
              title={copied === r.key ? 'Copied' : `Copy ${r.label}`}
              onClick={() => copy(r.key, r.key === 'email' ? r.value : r.href)}
            >
              <Icon name={copied === r.key ? 'check' : 'copy'} size={17} color={copied === r.key ? '#15803D' : undefined} />
            </button>
            <a className="icon-btn" href={r.href} target="_blank" rel="noreferrer" aria-label={`Open ${r.label}`}>
              <Icon name="external" size={17} />
            </a>
          </div>
        ))}
      </div>
      <p className="visually-hidden" aria-live="polite">
        {copied ? `${ROWS.find((r) => r.key === copied)?.label} copied` : ''}
      </p>
      <div className="links">
        <a className="btn btn--primary" href={`mailto:${profile.email}`}>
          <Icon name="mail" size={16} /> Email me
        </a>
      </div>
    </>
  )
}
