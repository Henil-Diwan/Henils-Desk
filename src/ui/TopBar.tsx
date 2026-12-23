import { useEffect, useRef, useState } from 'react'
import { profile } from '../data/resume'
import { useAppStore } from '../state/store'
import { Icon } from './icons'
import { SearchBox } from './SearchResults'

function DayNight() {
  const timeOfDay = useAppStore((s) => s.timeOfDay)
  const setTimeOfDay = useAppStore((s) => s.setTimeOfDay)
  return (
    <div className="segmented" role="group" aria-label="Lighting">
      <button type="button" aria-label="Day" aria-pressed={timeOfDay === 'day'} onClick={() => setTimeOfDay('day')}>
        <Icon name="sun" size={15} /> <span className="seg-text">Day</span>
      </button>
      <button type="button" aria-label="Night" aria-pressed={timeOfDay === 'night'} onClick={() => setTimeOfDay('night')}>
        <Icon name="moon" size={15} /> <span className="seg-text">Night</span>
      </button>
    </div>
  )
}

export function TopBar() {
  const menuOpen = useAppStore((s) => s.menuOpen)
  const setMenuOpen = useAppStore((s) => s.setMenuOpen)
  const [searching, setSearching] = useState(false) // phone: search field replaces the logo
  const input = useRef<HTMLInputElement>(null)

  // "/" focuses search from anywhere, unless the user is already typing.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (e.key !== '/' || t.closest('input, textarea, [contenteditable="true"]')) return
      e.preventDefault()
      setSearching(true)
      input.current?.focus()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <header className={`topbar ${searching ? 'topbar--searching' : ''}`}>
      <a className="brand" href="#">
        <span className="brand__logo" aria-hidden="true">
          {profile.initials}
        </span>
        <span className="brand__text">
          <h1 className="brand__name">{profile.name}</h1>
          <span className="brand__sub" style={{ display: 'block' }}>
            {profile.title}
          </span>
        </span>
      </a>

      <SearchBox inputRef={input} onDone={() => setSearching(false)} />

      <div className="topbar__actions">
        <DayNight />
        <a className="btn btn--primary" href="#resume">
          <Icon name="file" size={16} /> Plain resume
        </a>
      </div>

      <div className="topbar__compact">
        <button
          type="button"
          className="icon-btn"
          aria-label="Search"
          onClick={() => {
            setSearching(true)
            requestAnimationFrame(() => input.current?.focus())
          }}
        >
          <Icon name="search" size={20} />
        </button>
        <button
          type="button"
          className="icon-btn"
          aria-label="Menu"
          aria-expanded={menuOpen}
          aria-controls="phone-menu"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <Icon name={menuOpen ? 'close' : 'menu'} size={20} />
        </button>
      </div>

      {menuOpen && (
        <div className="menu panel" id="phone-menu">
          <DayNight />
          <a className="btn btn--primary" href="#resume" onClick={() => setMenuOpen(false)}>
            <Icon name="file" size={16} /> Plain resume
          </a>
        </div>
      )}
    </header>
  )
}
