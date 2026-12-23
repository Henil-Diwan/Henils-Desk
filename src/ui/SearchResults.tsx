import { useId, useMemo, useState, type KeyboardEvent, type RefObject } from 'react'
import { search, type SearchEntry, type SearchKind } from '../data/search'
import { useAppStore } from '../state/store'
import { Icon, type IconName } from './icons'

const KIND_ICON: Record<SearchKind, IconName> = {
  Project: 'code',
  Skill: 'layers',
  Publication: 'book',
  Certification: 'award',
  Education: 'graduation',
  Experience: 'briefcase',
  Section: 'sparkle',
}

interface Props {
  inputRef: RefObject<HTMLInputElement | null>
  /** Called after a result opens or the search is dismissed (phone: hide the field). */
  onDone: () => void
}

/** Search input with a results dropdown (ARIA combobox + listbox). */
export function SearchBox({ inputRef, onDone }: Props) {
  const openCard = useAppStore((s) => s.openCard)
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const results = useMemo(() => search(query), [query])
  const listId = useId()
  const optionId = (i: number) => `${listId}-opt-${i}`
  const showList = open && query.trim().length > 0

  const choose = (r: SearchEntry | undefined) => {
    if (!r) return
    openCard(r.card)
    setQuery('')
    setOpen(false)
    inputRef.current?.blur()
    onDone()
  }

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      setOpen(true)
      if (!results.length) return
      const step = e.key === 'ArrowDown' ? 1 : -1
      setActive((a) => (a + step + results.length) % results.length)
    } else if (e.key === 'Enter') {
      e.preventDefault()
      choose(results[active])
    } else if (e.key === 'Escape') {
      // Keep Esc from also closing an open card.
      e.stopPropagation()
      e.nativeEvent.stopImmediatePropagation()
      if (query) {
        setQuery('')
        setOpen(false)
      } else {
        inputRef.current?.blur()
        onDone()
      }
    }
  }

  return (
    <div className="search" role="search">
      <Icon name="search" size={17} />
      <input
        ref={inputRef}
        type="text"
        role="combobox"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value)
          setActive(0)
          setOpen(true)
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => {
          setOpen(false)
          onDone()
        }}
        onKeyDown={onKey}
        placeholder="Search projects, skills…"
        aria-label="Search projects, skills and more"
        aria-expanded={showList}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={showList && results.length ? optionId(active) : undefined}
        autoComplete="off"
        spellCheck={false}
      />
      <kbd aria-hidden="true">/</kbd>
      {showList && (
        <div className="search-results panel">
          {results.length ? (
            <ul id={listId} role="listbox" aria-label="Search results">
              {results.map((r, i) => (
                <li
                  key={r.id}
                  id={optionId(i)}
                  role="option"
                  aria-selected={i === active}
                  className="search-result"
                  // Keep focus in the input so blur doesn't close the list before the click lands.
                  onMouseDown={(e) => e.preventDefault()}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => choose(r)}
                >
                  <span className="icon-tile">
                    <Icon name={KIND_ICON[r.kind]} size={16} />
                  </span>
                  <span className="row__main">
                    <span className="row__title">{r.title}</span>
                    <span className="row__sub">{r.detail}</span>
                  </span>
                  <span className="search-result__kind">{r.kind}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="search-empty" role="status" id={listId}>
              No matches for “{query.trim()}”. Try a project, skill or school.
            </p>
          )}
        </div>
      )}
    </div>
  )
}
