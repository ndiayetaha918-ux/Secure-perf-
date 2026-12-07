import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { brightChrome, chrome, iridescentChrome, lensGlass, satin } from './studio'
import { boss, bubble, circle, easeOutBack, easeOutCubic, relief, roundRect, span } from './relief'

export type Level = 'idle' | 'on' | 'off'

/* One pointer for every object: they lean a little toward the cursor. */
export const pointer = { x: 0, y: 0 }
if (typeof window !== 'undefined') {
  window.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType !== 'mouse') return
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1
    },
    { passive: true },
  )
}

export const damp = THREE.MathUtils.damp
const levelValue = (l: Level) => (l === 'on' ? 1 : l === 'off' ? -1 : 0)

export type ObjectProps = { level?: Level; still?: boolean }

/**
 * The clocks every object runs on. `t` stops when motion is reduced; `life` counts
 * from the object's first frame on screen and drives its entrance (with reduced
 * motion the entrance is simply over). `k` is the damped open/closed state.
 */
export function useDrive(level: Level, still: boolean) {
  const clock = useRef(0)
  const life = useRef(still ? 99 : 0)
  const k = useRef(0)
  return (dt: number) => {
    const step = Math.min(dt, 0.05)
    if (!still) {
      clock.current += step
      life.current += step
    }
    k.current = damp(k.current, levelValue(level), 3, step)
    return { t: clock.current, life: life.current, k: k.current, on: Math.max(0, k.current), step }
  }
}

/* ───────────── Advisory: a conversation ─────────────
   Two speech bubbles built like the logo mark: a proud polished rim, a satin
   plate inside, and on it the content in relief (three dots for the one
   speaking, two lines of text for the answer). They come in one after the
   other; the dots then keep "typing". Open, the two face you and part a little. */
const BUBBLE_A = bubble(1.9, 1.3, 0.42, -1)
const BUBBLE_B = bubble(1.5, 1.02, 0.36, 1)

export function Dialogue({ level = 'idle', still = false }: ObjectProps) {
  const rimMat = useMemo(() => iridescentChrome(0.6), [])
  const plateMat = useMemo(() => satin(), [])
  const bossMat = useMemo(() => brightChrome(), [])
  const a = useMemo(() => relief(BUBBLE_A, { rim: 0.13, depth: 0.22, bevel: 0.055 }), [])
  const b = useMemo(() => relief(BUBBLE_B, { rim: 0.11, depth: 0.18, bevel: 0.05 }), [])
  const dot = useMemo(() => boss(circle(0.13), 0.04, 0.05), [])
  const lines = useMemo(() => [boss(roundRect(0.86, 0.15, 0.075), 0.03, 0.03), boss(roundRect(0.56, 0.15, 0.075), 0.03, 0.03)], [])
  const group = useRef<THREE.Group>(null)
  const ga = useRef<THREE.Group>(null)
  const gb = useRef<THREE.Group>(null)
  const dots = useRef<(THREE.Mesh | null)[]>([])
  const drive = useDrive(level, still)

  useFrame((_, dt) => {
    const g = group.current
    if (!g || !ga.current || !gb.current) return
    const { t, life, on, k, step } = drive(dt)
    // entrance: the answer slides in from the right, then the question pops in front
    const pb = easeOutBack(span(life, 0.05, 0.9), 1.3)
    const pa = easeOutBack(span(life, 0.35, 0.9), 1.5)
    gb.current.position.set(0.52 + (1 - pb) * 1.4 + on * 0.12, 0.42 + on * 0.06 + Math.sin(t * 0.9 + 1.4) * 0.03, -0.55)
    gb.current.scale.setScalar(Math.max(0.001, pb) * 0.94)
    gb.current.rotation.y = (1 - pb) * -1.1
    ga.current.position.set(-0.36 - on * 0.1, -0.2 + Math.sin(t * 0.9) * 0.035, 0.12)
    ga.current.scale.setScalar(Math.max(0.001, pa))
    ga.current.rotation.y = (1 - pa) * 1.2
    ga.current.rotation.z = (1 - pa) * 0.35
    // the dots arrive one by one, then rise in turn as if typing
    dots.current.forEach((m, i) => {
      if (!m) return
      const pd = easeOutBack(span(life, 0.85 + i * 0.12, 0.5), 2)
      const wave = Math.max(0, Math.sin(t * (3.4 + on * 1.6) - i * 0.9))
      m.scale.setScalar(Math.max(0.001, pd))
      m.position.z = a.plateTop + wave * wave * 0.07
    })
    // the pair sways slowly; open, it turns to face you
    const ry = (-0.28 + Math.sin(t * 0.45) * 0.16) * (1 - on * 0.85)
    const rx = (0.16 + Math.sin(t * 0.33) * 0.05) * (1 - on * 0.6)
    g.rotation.y = damp(g.rotation.y, ry + pointer.x * 0.14, 3, step)
    g.rotation.x = damp(g.rotation.x, rx + pointer.y * 0.08, 3, step)
    g.position.y = 0.06 + Math.sin(t * 0.7) * 0.025
    g.scale.setScalar(0.95 + k * 0.06)
  })

  return (
    <group ref={group}>
      <group ref={gb}>
        <mesh geometry={b.rim} material={rimMat} />
        <mesh geometry={b.plate} material={plateMat} />
        {lines.map((geo, i) => (
          <mesh key={i} geometry={geo} material={bossMat} position={[i ? -0.24 : -0.09, i ? -0.14 : 0.13, b.plateTop]} />
        ))}
      </group>
      <group ref={ga}>
        <mesh geometry={a.rim} material={rimMat} />
        <mesh geometry={a.plate} material={plateMat} />
        {[-0.42, 0, 0.42].map((x, i) => (
          <mesh
            key={x}
            ref={(m: THREE.Mesh | null) => {
              dots.current[i] = m
            }}
            geometry={dot}
            material={bossMat}
            position={[x, 0.02, a.plateTop]}
          />
        ))}
      </group>
    </group>
  )
}

/* ───────────── Training: levels ─────────────
   Four slabs stacked like levels of competence; they part and align
   when the band opens. */
export function Strata({ level = 'idle', still = false }: ObjectProps) {
  const mat = useMemo(() => chrome(0.16), [])
  const sizes = [2.1, 1.62, 1.14, 0.66]
  const refs = useRef<(THREE.Mesh | null)[]>([])
  const group = useRef<THREE.Group>(null)
  const drive = useDrive(level, still)

  useFrame((_, dt) => {
    const g = group.current
    if (!g) return
    const { t, on, k, step } = drive(dt)
    refs.current.forEach((m, i) => {
      if (!m) return
      const gap = 0.07 + 0.035 * Math.sin(t * 0.9 + i * 0.7) + on * 0.16
      m.position.y = (i - 1.5) * (0.24 + gap)
      m.rotation.y = (i % 2 ? 1 : -1) * Math.sin(t * 0.35 + i) * 0.35 * (1 - on * 0.7) + i * 0.2 * (1 - on)
    })
    g.rotation.y = damp(g.rotation.y, t * 0.12 + pointer.x * 0.25, 3, step)
    g.rotation.x = damp(g.rotation.x, 0.5 + pointer.y * 0.1, 3, step)
    g.scale.setScalar(0.9 + k * 0.05)
  })

  return (
    <group ref={group}>
      {sizes.map((s, i) => (
        <RoundedBox
          key={s}
          ref={(m: THREE.Mesh | null) => {
            refs.current[i] = m
          }}
          args={[s, 0.22, s]}
          radius={0.07}
          smoothness={5}
          material={mat}
        />
      ))}
    </group>
  )
}

/* ───────────── Research and evaluation: a magnifying glass ─────────────
   A polished rim with a clear coated lens, on a handle of satin steel (light
   enough to read on black) ringed with two polished bands. It swings in on
   arrival, then scans slowly in a small circle; open, it turns to you. */
export function Loupe({ level = 'idle', still = false }: ObjectProps) {
  const rimMat = useMemo(() => iridescentChrome(0.55), [])
  const metal = useMemo(() => chrome(0.12), [])
  const grip = useMemo(() => new THREE.MeshStandardMaterial({ color: '#d9d9de', metalness: 1, roughness: 0.34, envMapIntensity: 1.6 }), [])
  const glass = useMemo(() => lensGlass(), [])
  const group = useRef<THREE.Group>(null)
  const swing = useRef<THREE.Group>(null)
  const drive = useDrive(level, still)

  useFrame((_, dt) => {
    const g = group.current
    if (!g || !swing.current) return
    const { t, life, on, k, step } = drive(dt)
    // entrance: it swings up from below, turning on its handle
    const p = easeOutBack(span(life, 0.05, 1.25), 1.25)
    swing.current.rotation.z = (1 - p) * -1.5
    swing.current.rotation.y = (1 - p) * 2.4
    swing.current.position.y = (1 - easeOutCubic(span(life, 0.05, 0.9))) * -1.2
    // then a slow scan, as if reading a page
    const scan = 1 - on * 0.8
    const ry = (0.45 + Math.sin(t * 0.42) * 0.2) * (1 - on * 0.85)
    const rx = (-0.12 + Math.sin(t * 0.31) * 0.06) * (1 - on * 0.6)
    g.rotation.y = damp(g.rotation.y, ry + pointer.x * 0.12, 3, step)
    g.rotation.x = damp(g.rotation.x, rx + pointer.y * 0.08, 3, step)
    g.position.x = Math.cos(t * 0.7) * 0.09 * scan
    g.position.y = Math.sin(t * 0.7) * 0.06 * scan
    g.scale.setScalar(0.96 + k * 0.06)
  })

  return (
    <group ref={group}>
      <group ref={swing}>
        {/* the whole glass leans so the handle points down and to the right */}
        <group rotation-z={0.72} position={[-0.32, 0.3, 0]}>
          <mesh material={rimMat}>
            <torusGeometry args={[0.66, 0.09, 48, 160]} />
          </mesh>
          <mesh material={glass} scale={[1, 1, 0.13]}>
            <sphereGeometry args={[0.62, 64, 32]} />
          </mesh>
          {/* collar, handle with two bands, end cap */}
          <mesh material={metal} position={[0, -0.86, 0]}>
            <cylinderGeometry args={[0.1, 0.125, 0.24, 48]} />
          </mesh>
          <mesh material={grip} position={[0, -1.46, 0]}>
            <cylinderGeometry args={[0.13, 0.115, 0.98, 48]} />
          </mesh>
          {[-1.12, -1.8].map((y) => (
            <mesh key={y} material={rimMat} position={[0, y, 0]} rotation-x={Math.PI / 2}>
              <torusGeometry args={[0.128, 0.022, 16, 64]} />
            </mesh>
          ))}
          <mesh material={metal} position={[0, -1.95, 0]}>
            <sphereGeometry args={[0.13, 32, 16]} />
          </mesh>
        </group>
      </group>
    </group>
  )
}
