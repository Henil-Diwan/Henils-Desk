import { useEffect, useMemo, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import { NeutralToneMapping } from 'three'
import { CameraRig } from './CameraRig'
import { Lights } from './Lights'
import { Room } from './room/Room'
import { DeskScene } from './objects/DeskScene'
import { DevStats } from './DevStats'
import { ViewportSync } from './ViewportSync'
import { NightDriver } from './useNight'
import { useAppStore } from '../state/store'

function isPhone() {
  return window.matchMedia('(max-width: 640px), (pointer: coarse)').matches
}

/**
 * The shadow map is the most expensive pass and nothing in the room moves
 * fast, so it re-renders at ~30 Hz instead of every frame.
 */
function ShadowThrottle() {
  const gl = useThree((s) => s.gl)
  useEffect(() => {
    gl.shadowMap.autoUpdate = false
    gl.shadowMap.needsUpdate = true
    return () => {
      gl.shadowMap.autoUpdate = true
    }
  }, [gl])
  let frame = 0
  useFrame(() => {
    frame++
    if (frame % 2 === 0) gl.shadowMap.needsUpdate = true
  })
  return null
}

/** Stop rendering entirely while the tab is hidden. */
function usePageVisible() {
  const [visible, setVisible] = useState(() => document.visibilityState === 'visible')
  useEffect(() => {
    const on = () => setVisible(document.visibilityState === 'visible')
    document.addEventListener('visibilitychange', on)
    return () => document.removeEventListener('visibilitychange', on)
  }, [])
  return visible
}

/** The 3D chunk. Loaded lazily from App so the HTML shell renders first. */
export default function Scene() {
  const mobile = useMemo(isPhone, [])
  const visible = usePageVisible()
  const maxDpr = mobile ? 1.5 : 2
  // Drops resolution if the device can't keep up, never below 1.
  const [dpr, setDpr] = useState(Math.min(maxDpr, window.devicePixelRatio || 1))

  // R3F sizes the canvas from a ResizeObserver, whose first callback only
  // arrives when the browser paints. In a window that isn't painting yet
  // (behind other windows, minimized) the canvas would start at 0×0. Its
  // window-resize listener measures synchronously, so nudge it on mount and
  // whenever the page comes back into view. ViewportSync covers the rest.
  useEffect(() => {
    const remeasure = () => window.dispatchEvent(new Event('resize'))
    const onVisible = () => document.visibilityState === 'visible' && remeasure()
    remeasure()
    const raf = requestAnimationFrame(remeasure)
    document.addEventListener('visibilitychange', onVisible)
    window.addEventListener('focus', remeasure)
    window.addEventListener('pageshow', remeasure)
    return () => {
      cancelAnimationFrame(raf)
      document.removeEventListener('visibilitychange', onVisible)
      window.removeEventListener('focus', remeasure)
      window.removeEventListener('pageshow', remeasure)
    }
  }, [])

  return (
    <Canvas
      shadows="percentage"
      dpr={dpr}
      frameloop={visible ? 'always' : 'never'}
      gl={{ antialias: true, alpha: true, toneMapping: NeutralToneMapping, powerPreference: 'high-performance' }}
      // Decorative for assistive tech: SceneNav offers the same objects as buttons.
      aria-hidden="true"
      onCreated={() => useAppStore.getState().setSceneReady()}
      onPointerMissed={() => useAppStore.getState().select(null)}
    >
      <PerformanceMonitor
        onDecline={() => setDpr((d) => Math.max(1, Math.round((d - 0.5) * 2) / 2))}
        flipflops={3}
        onFallback={() => setDpr(1)}
      />
      <ShadowThrottle />
      <ViewportSync />
      <NightDriver />
      <CameraRig />
      <Lights mobile={mobile} />
      <Room />
      <DeskScene />
      {import.meta.env.DEV && <DevStats />}
    </Canvas>
  )
}
