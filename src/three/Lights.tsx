import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Color, type AmbientLight, type DirectionalLight, type HemisphereLight, type PointLight } from 'three'
import { ROOM } from './dims'
import { lampBulbWorld } from './objects/DeskDecor'
import { lightColors } from './palette'
import { mix, night } from './useNight'

interface Props {
  mobile: boolean
}

// Key light sits up and to the front-right so the corner's inner faces read
// clearly; shadows fall back toward the walls like a classic isometric room.
const KEY_POSITION: [number, number, number] = [7, 16, 10]
const SHADOW_EXTENT = Math.max(ROOM.width, ROOM.depth) * 0.75

// Day is soft daylight; night is dim blue moonlight with the desk lamp on.
const DAY = { hemi: 1.7, fill: 1.05, key: 1.5, lamp: 0 }
const NIGHT = { hemi: 0.55, fill: 0.22, key: 0.45, lamp: 7 }
const NIGHT_COLORS = { sky: '#3D5A8C', ground: '#1B2333', fill: '#6F7FA8', key: '#9DB4E0' }

// Just under the lamp's bulb, so the light falls on the desk.
const bulb = lampBulbWorld()
const LAMP_LIGHT: [number, number, number] = [bulb[0], bulb[1] - 0.08, bulb[2]]

export function Lights({ mobile }: Props) {
  const key = useRef<DirectionalLight>(null)
  const hemi = useRef<HemisphereLight>(null)
  const fill = useRef<AmbientLight>(null)
  const lamp = useRef<PointLight>(null)

  const c = useMemo(
    () => ({
      daySky: new Color(lightColors.sky),
      dayGround: new Color(lightColors.ground),
      dayFill: new Color(lightColors.fill),
      dayKey: new Color(lightColors.key),
      nightSky: new Color(NIGHT_COLORS.sky),
      nightGround: new Color(NIGHT_COLORS.ground),
      nightFill: new Color(NIGHT_COLORS.fill),
      nightKey: new Color(NIGHT_COLORS.key),
    }),
    [],
  )

  useEffect(() => {
    const light = key.current
    if (!light) return
    const cam = light.shadow.camera
    cam.left = -SHADOW_EXTENT
    cam.right = SHADOW_EXTENT
    cam.top = SHADOW_EXTENT
    cam.bottom = -SHADOW_EXTENT
    cam.near = 4
    cam.far = 40
    cam.updateProjectionMatrix()
  }, [])

  useFrame(() => {
    const n = night.value
    if (hemi.current) {
      hemi.current.intensity = mix(DAY.hemi, NIGHT.hemi, n)
      hemi.current.color.lerpColors(c.daySky, c.nightSky, n)
      hemi.current.groundColor.lerpColors(c.dayGround, c.nightGround, n)
    }
    if (fill.current) {
      fill.current.intensity = mix(DAY.fill, NIGHT.fill, n)
      fill.current.color.lerpColors(c.dayFill, c.nightFill, n)
    }
    if (key.current) {
      key.current.intensity = mix(DAY.key, NIGHT.key, n)
      key.current.color.lerpColors(c.dayKey, c.nightKey, n)
    }
    if (lamp.current) {
      lamp.current.intensity = mix(DAY.lamp, NIGHT.lamp, n)
      lamp.current.visible = n > 0.01
    }
  })

  const mapSize = mobile ? 1024 : 2048

  return (
    <>
      <hemisphereLight ref={hemi} args={[lightColors.sky, lightColors.ground, DAY.hemi]} />
      <ambientLight ref={fill} color={lightColors.fill} intensity={DAY.fill} />
      <directionalLight
        ref={key}
        color={lightColors.key}
        position={KEY_POSITION}
        intensity={DAY.key}
        castShadow
        shadow-mapSize-width={mapSize}
        shadow-mapSize-height={mapSize}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
        shadow-radius={4}
      />
      {/* Desk lamp: warm pool of light at night, no shadows (one shadow caster only). */}
      <pointLight ref={lamp} position={LAMP_LIGHT} color="#FFB65C" intensity={0} distance={5.5} decay={1.6} />
    </>
  )
}
