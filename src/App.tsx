import { lazy, Suspense } from 'react'
import { BottomSheet } from './ui/BottomSheet'
import { DetailCard } from './ui/DetailCard'
import { useCompact, useHash } from './ui/hooks'
import { OgView } from './ui/OgView'
import { ResumePage } from './ui/ResumePage'
import { RoomLoading } from './ui/RoomLoading'
import { SceneErrorBoundary } from './ui/SceneErrorBoundary'
import { SceneNav } from './ui/SceneNav'
import { SkipIntro } from './ui/SkipIntro'
import { TabsPanel } from './ui/TabsPanel'
import { TopBar } from './ui/TopBar'
import { ViewControls } from './ui/ViewControls'

// The 3D chunk loads after the HTML shell so panels and the plain resume render first.
const Scene = lazy(() => import('./three/Scene'))

export default function App() {
  const hash = useHash()
  const compact = useCompact()

  // The plain resume never loads the 3D chunk.
  if (hash === '#resume') return <ResumePage />
  if (hash === '#og') return <OgView Scene={Scene} />

  return (
    <div className="app ui">
      <a className="skip-link" href="#resume">
        Skip to plain resume
      </a>
      <div className="scene">
        <RoomLoading />
        <SceneErrorBoundary>
          <Suspense fallback={null}>
            <Scene />
          </Suspense>
        </SceneErrorBoundary>
      </div>
      <TopBar />
      <main>
        <SceneNav />
        <SkipIntro />
        {compact ? (
          <BottomSheet />
        ) : (
          <>
            <ViewControls />
            <DetailCard />
            <TabsPanel />
          </>
        )}
      </main>
    </div>
  )
}
