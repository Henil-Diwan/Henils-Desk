import { timeline, type TimelineStep } from '../data/resume'
import { useAppStore } from '../state/store'
import { Icon } from './icons'

function StepDot({ step }: { step: TimelineStep }) {
  if (step.status === 'done')
    return (
      <span className="dot">
        <Icon name="check" size={14} />
      </span>
    )
  if (step.status === 'current')
    return (
      <span className="dot dot--current">
        <Icon name="graduation" size={15} />
      </span>
    )
  return (
    <span className="dot dot--todo">
      <Icon name="briefcase" size={13} />
    </span>
  )
}

/** Status for screen readers, appended after the visible label and date. */
const StepStatus = ({ step }: { step: TimelineStep }) => (
  <span className="visually-hidden">
    {step.status === 'done' ? ', done' : step.status === 'current' ? ', current' : ', upcoming'}
  </span>
)

/** Career timeline as a vertical list (phone bottom sheet). */
export function TimelineList() {
  const openCard = useAppStore((s) => s.openCard)
  return (
    <ol className="stops">
      {timeline.map((s, i) => (
        <li key={`${s.label}-${i}`} className={s.status === 'upcoming' ? 'todo' : ''}>
          <button type="button" onClick={() => openCard(s.target)}>
            <StepDot step={s} />
            <span style={{ paddingTop: 4 }}>
              <span className="row__title">{s.label}</span>
              <span className="row__sub">{s.date}</span>
              <StepStatus step={s} />
            </span>
            {s.status === 'current' && (
              <span className="pill pill--green pill--live" style={{ marginLeft: 'auto', alignSelf: 'center' }}>
                Now
              </span>
            )}
          </button>
        </li>
      ))}
    </ol>
  )
}
