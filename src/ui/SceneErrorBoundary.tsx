import { Component, type ReactNode } from 'react'

interface State {
  failed: boolean
}

/** If WebGL isn't available the room can't render; the panels and plain resume still work. */
export class SceneErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { failed: false }

  static getDerivedStateFromError(): State {
    return { failed: true }
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div className="room-loading room-loading--error">
        <p>
          This browser can't show the 3D room. <a href="#resume">Read the plain resume</a> instead.
        </p>
      </div>
    )
  }
}
