import { useCallback, useEffect, useRef, useState } from 'react'
import { useThree } from '@react-three/fiber'
import { CameraControls, OrthographicCamera } from '@react-three/drei'
import CameraControlsImpl from 'camera-controls'
import { Box3, MathUtils, Vector3, type OrthographicCamera as OrthoCam } from 'three'
import { useAppStore } from '../state/store'
import { COMPACT_MAX, viewInsets, type Insets } from '../ui/layout'
import { ROOM_BOUNDS } from './dims'
import { ANCHORS } from './layout'
import { reducedMotion } from './motion'

const { ACTION } = CameraControlsImpl

// Classic isometric view: 45° around, 35° down. Angles are measured like
// OrbitControls: azimuth around +y from +z, polar from straight up.
const AZIMUTH = MathUtils.degToRad(45)
const ELEVATION = MathUtils.degToRad(35)
const POLAR = Math.PI / 2 - ELEVATION
// Free to look around, but the open side of the room always faces the viewer.
const AZIMUTH_RANGE = MathUtils.degToRad(40)
const POLAR_MIN = MathUtils.degToRad(22)
const POLAR_MAX = MathUtils.degToRad(76)
const DISTANCE = 60
const FILL = 0.98 // share of the panel-free area the room should occupy
const ZOOM_MIN_FACTOR = 0.6
const ZOOM_MAX_FACTOR = 4.5
const ZOOM_STEP = 1.3
const ROTATE_STEP = MathUtils.degToRad(15)
// Close-ups use each anchor's zoom scaled by this, relative to the fitted room.
const FOCUS_ZOOM_SCALE = 0.75
// Smoothing (seconds): transitions, and how tightly the camera follows a drag.
const SMOOTH = 0.28
const DRAG_SMOOTH = 0.1
// Load intro: start higher, turned a little, zoomed out; settle in ~2 s.
const INTRO_AZIMUTH = AZIMUTH + MathUtils.degToRad(18)
const INTRO_POLAR = POLAR - MathUtils.degToRad(9)
const INTRO_ZOOM = 0.88
const INTRO_SMOOTH = 0.55
// The orbit point may be panned this far beyond the room before it eases back.
const PAN_MARGIN = 3

interface View {
  target: Vector3
  zoom: number
}

const BOUNDS_CENTER = new Vector3(
  (ROOM_BOUNDS.min[0] + ROOM_BOUNDS.max[0]) / 2,
  (ROOM_BOUNDS.min[1] + ROOM_BOUNDS.max[1]) / 2,
  (ROOM_BOUNDS.min[2] + ROOM_BOUNDS.max[2]) / 2,
)

const CORNERS: Vector3[] = []
for (const x of [ROOM_BOUNDS.min[0], ROOM_BOUNDS.max[0]])
  for (const y of [ROOM_BOUNDS.min[1], ROOM_BOUNDS.max[1]])
    for (const z of [ROOM_BOUNDS.min[2], ROOM_BOUNDS.max[2]]) CORNERS.push(new Vector3(x, y, z))

const PAN_BOUNDS = new Box3(
  new Vector3(...ROOM_BOUNDS.min).subScalar(PAN_MARGIN),
  new Vector3(...ROOM_BOUNDS.max).addScalar(PAN_MARGIN),
)

/** Camera position for a target at the given orbit angles. */
function orbitPosition(target: Vector3, azimuth = AZIMUTH, polar = POLAR) {
  return new Vector3().setFromSphericalCoords(DISTANCE, polar, azimuth).add(target)
}

/** The camera's screen-right and screen-up axes for given orbit angles. */
function screenAxes(azimuth: number, polar: number) {
  const back = new Vector3().setFromSphericalCoords(1, polar, azimuth) // camera → target is -back
  const right = new Vector3(0, 1, 0).cross(back).normalize()
  const up = back.clone().cross(right).normalize()
  return { right, up }
}

/**
 * Moves `target` so that a point at the target appears at the center of the
 * panel-free area instead of the screen center.
 */
function offsetForInsets(target: Vector3, azimuth: number, polar: number, insets: Insets, zoom: number) {
  const { right, up } = screenAxes(azimuth, polar)
  const dx = (insets.left - insets.right) / 2 // px the free area's center sits right of screen center
  const dy = (insets.top - insets.bottom) / 2 // px it sits below
  return target.addScaledVector(right, -dx / zoom).addScaledVector(up, dy / zoom)
}

export function CameraRig() {
  // Held in state, not refs: effects must re-run once both exist.
  const [cam, setCam] = useState<OrthoCam | null>(null)
  const [ctl, setCtl] = useState<CameraControlsImpl | null>(null)
  const size = useThree((s) => s.size)
  const selectedId = useAppStore((s) => s.selectedId)
  const command = useAppStore((s) => s.cameraCommand)
  // Compact layouts: the room fits the space above the bottom sheet's current snap.
  // Desktop has no sheet, so its framing must not react to the snap.
  const storeSnap = useAppStore((s) => s.sheetSnap)
  const sheetSnap = size.width <= COMPACT_MAX ? storeSnap : 'half'
  const og = useAppStore((s) => s.og)
  const skipped = useAppStore((s) => s.intro.skipped)
  const [home, setHome] = useState<View | null>(null)
  const introStarted = useRef(false)

  /** Animate unless the viewer asked for reduced motion. */
  const smooth = () => !reducedMotion()

  // Controls setup: mouse, touch, limits, feel.
  useEffect(() => {
    if (!ctl) return
    if (import.meta.env.DEV) Object.assign(window, { __controls: ctl })
    ctl.mouseButtons.left = ACTION.ROTATE
    ctl.mouseButtons.right = ACTION.TRUCK
    ctl.mouseButtons.middle = ACTION.ZOOM
    ctl.mouseButtons.wheel = ACTION.ZOOM
    ctl.touches.one = ACTION.TOUCH_ROTATE
    ctl.touches.two = ACTION.TOUCH_ZOOM_TRUCK
    ctl.touches.three = ACTION.TOUCH_TRUCK
    ctl.dollyToCursor = true // zoom toward the pointer, not the center
    ctl.dollySpeed = 0.45 // wheel/pinch zoom rate (also used for orthographic zoom)
    ctl.smoothTime = SMOOTH
    ctl.draggingSmoothTime = DRAG_SMOOTH
    ctl.azimuthRotateSpeed = 0.7
    ctl.polarRotateSpeed = 0.7
    ctl.minAzimuthAngle = AZIMUTH - AZIMUTH_RANGE
    ctl.maxAzimuthAngle = AZIMUTH + AZIMUTH_RANGE
    ctl.minPolarAngle = POLAR_MIN
    ctl.maxPolarAngle = POLAR_MAX
    ctl.minDistance = ctl.maxDistance = DISTANCE // orthographic: zoom, never dolly
    ctl.setBoundary(PAN_BOUNDS)
    ctl.boundaryFriction = 0.15
  }, [ctl])

  /**
   * Fit the room's bounding box into the part of the viewport not covered by
   * panels, as seen from the default angle.
   */
  const fit = useCallback(() => {
    if (!cam || !ctl) return
    const insets = viewInsets(size.width, size.height, sheetSnap, og)
    const { right, up } = screenAxes(AZIMUTH, POLAR)
    let minX = Infinity
    let maxX = -Infinity
    let minY = Infinity
    let maxY = -Infinity
    for (const c of CORNERS) {
      const d = c.clone().sub(BOUNDS_CENTER)
      minX = Math.min(minX, d.dot(right))
      maxX = Math.max(maxX, d.dot(right))
      minY = Math.min(minY, d.dot(up))
      maxY = Math.max(maxY, d.dot(up))
    }
    const availW = Math.max(120, size.width - insets.left - insets.right)
    const availH = Math.max(120, size.height - insets.top - insets.bottom)
    const zoom = Math.min((availW * FILL) / (maxX - minX), (availH * FILL) / (maxY - minY))
    const target = BOUNDS_CENTER.clone()
      .addScaledVector(right, (minX + maxX) / 2)
      .addScaledVector(up, (minY + maxY) / 2)
    offsetForInsets(target, AZIMUTH, POLAR, insets, zoom)

    ctl.minZoom = zoom * ZOOM_MIN_FACTOR
    ctl.maxZoom = zoom * ZOOM_MAX_FACTOR
    setHome({ target, zoom })

    if (introStarted.current) return // later fits: the selection effect eases to the new home
    introStarted.current = true
    const { startIntro, finishIntro, skipIntro } = useAppStore.getState()
    const end = orbitPosition(target)
    if (reducedMotion() || og) {
      void ctl.setLookAt(end.x, end.y, end.z, target.x, target.y, target.z, false)
      void ctl.zoomTo(zoom, false)
      if (og) skipIntro()
      else finishIntro()
      return
    }
    // Intro: jump to the opening pose, then glide into the default view.
    const start = orbitPosition(target, INTRO_AZIMUTH, INTRO_POLAR)
    void ctl.setLookAt(start.x, start.y, start.z, target.x, target.y, target.z, false)
    void ctl.zoomTo(zoom * INTRO_ZOOM, false)
    ctl.smoothTime = INTRO_SMOOTH
    startIntro()
    void Promise.all([
      ctl.setLookAt(end.x, end.y, end.z, target.x, target.y, target.z, true),
      ctl.zoomTo(zoom, true),
    ]).then(() => {
      ctl.smoothTime = SMOOTH
      finishIntro()
    })
  }, [cam, ctl, size.width, size.height, sheetSnap, og])

  useEffect(() => {
    fit()
  }, [fit])

  // Skipping the intro jumps straight to the end of it.
  useEffect(() => {
    if (!skipped || !ctl || !home) return
    const end = orbitPosition(home.target)
    ctl.smoothTime = SMOOTH
    void ctl.setLookAt(end.x, end.y, end.z, home.target.x, home.target.y, home.target.z, false)
    void ctl.zoomTo(home.zoom, false)
  }, [skipped, ctl, home])

  // Fly to the selected object (keeping the viewer's current angle), or back home.
  useEffect(() => {
    if (!home || !ctl) return
    const intro = useAppStore.getState().intro
    if (intro.startedAt !== null && intro.doneAt === null) return // the intro owns the camera
    const anchor = selectedId ? ANCHORS[selectedId] : undefined
    if (!anchor) {
      void ctl.moveTo(home.target.x, home.target.y, home.target.z, smooth())
      void ctl.zoomTo(home.zoom, smooth())
      return
    }
    const zoom = home.zoom * anchor.zoom * FOCUS_ZOOM_SCALE
    const insets = viewInsets(size.width, size.height, sheetSnap, og)
    const target = offsetForInsets(new Vector3(...anchor.focus), ctl.azimuthAngle, ctl.polarAngle, insets, zoom)
    void ctl.moveTo(target.x, target.y, target.z, smooth())
    void ctl.zoomTo(zoom, smooth())
  }, [selectedId, home, ctl, size.width, size.height, sheetSnap, og])

  // View-control buttons: the same smooth path as everything else. Each press
  // runs once (by nonce), even if this effect re-runs for other reasons.
  const handled = useRef(0)
  useEffect(() => {
    if (!command || !ctl || !cam || !home || handled.current === command.nonce) return
    handled.current = command.nonce
    switch (command.type) {
      case 'zoomIn':
      case 'zoomOut': {
        const f = command.type === 'zoomIn' ? ZOOM_STEP : 1 / ZOOM_STEP
        void ctl.zoomTo(MathUtils.clamp(cam.zoom * f, ctl.minZoom, ctl.maxZoom), smooth())
        break
      }
      case 'rotateLeft':
      case 'rotateRight':
        void ctl.rotate(command.type === 'rotateLeft' ? -ROTATE_STEP : ROTATE_STEP, 0, smooth())
        break
      case 'reset': {
        useAppStore.getState().select(null)
        const end = orbitPosition(home.target)
        void ctl.setLookAt(end.x, end.y, end.z, home.target.x, home.target.y, home.target.z, smooth())
        void ctl.zoomTo(home.zoom, smooth())
        break
      }
    }
  }, [command, ctl, cam, home])

  return (
    <>
      {/* Position is set by the controls; a position prop would be re-applied on re-render. */}
      <OrthographicCamera ref={setCam} makeDefault near={1} far={200} />
      {cam && <CameraControls ref={setCtl} camera={cam} makeDefault />}
    </>
  )
}
