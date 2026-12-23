import { useAppStore, type CameraCommand } from '../state/store'
import { Icon, type IconName } from './icons'

const BUTTONS: { cmd: CameraCommand; icon: IconName; label: string }[] = [
  { cmd: 'zoomIn', icon: 'plus', label: 'Zoom in' },
  { cmd: 'zoomOut', icon: 'minus', label: 'Zoom out' },
  { cmd: 'rotateLeft', icon: 'rotateLeft', label: 'Rotate left' },
  { cmd: 'rotateRight', icon: 'rotateRight', label: 'Rotate right' },
  { cmd: 'reset', icon: 'home', label: 'Reset view' },
]

export function ViewControls() {
  const send = useAppStore((s) => s.sendCameraCommand)
  return (
    <div className="view-controls panel" role="toolbar" aria-label="View" aria-orientation="vertical">
      {BUTTONS.map((b, i) => (
        <span key={b.cmd} style={{ display: 'contents' }}>
          {i === 2 && <hr />}
          {i === 4 && <hr />}
          <button type="button" className="icon-btn" aria-label={b.label} title={b.label} onClick={() => send(b.cmd)}>
            <Icon name={b.icon} size={18} />
          </button>
        </span>
      ))}
    </div>
  )
}
