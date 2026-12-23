import { Suspense, type ComponentType } from 'react'
import { profile } from '../data/resume'

/**
 * `/#og`: the 1200×630 social preview. The real room plus a name lockup;
 * captured with Playwright into public/og.png.
 */
export function OgView({ Scene }: { Scene: ComponentType }) {
  return (
    <div className="app og">
      <div className="scene">
        <Suspense fallback={null}>
          <Scene />
        </Suspense>
      </div>
      <div className="og__lockup">
        <span className="brand__logo og__logo">{profile.initials}</span>
        <h1 className="og__name">{profile.name}</h1>
        <p className="og__title">{profile.title}</p>
        <p className="og__hint">Click around my desk to explore my resume.</p>
      </div>
    </div>
  )
}
