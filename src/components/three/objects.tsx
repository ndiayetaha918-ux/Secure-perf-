import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { chrome, iridescentChrome, lensGlass } from './studio'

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

const damp = THREE.MathUtils.damp
const levelValue = (l: Level) => (l === 'on' ? 1 : l === 'off' ? -1 : 0)

type ObjectProps = { level?: Level; still?: boolean }

/** A clock that stops when motion is reduced, and the damped open/closed state. */
function useDrive(level: Level, still: boolean) {
  const clock = useRef(0)
  const k = useRef(0)
  return (dt: number) => {
    const step = Math.min(dt, 0.05)
    if (!still) clock.current += step
    k.current = damp(k.current, levelValue(level), 3, step)
    return { t: clock.current, k: k.current, on: Math.max(0, k.current), step }
  }
}

/* ───────────── Advisory: three rings held together ─────────────
   Borromean rings: no two rings are linked, yet the three cannot be
   separated. Cooperation, in one object. */
class EllipseCurve3 extends THREE.Curve<THREE.Vector3> {
  a: number
  b: number
  plane: 0 | 1 | 2
  constructor(a: number, b: number, plane: 0 | 1 | 2) {
    super()
    this.a = a
    this.b = b
    this.plane = plane
  }
  getPoint(t: number, target = new THREE.Vector3()) {
    const th = t * Math.PI * 2
    const u = this.a * Math.cos(th)
    const v = this.b * Math.sin(th)
    if (this.plane === 0) return target.set(u, v, 0)
    if (this.plane === 1) return target.set(0, u, v)
    return target.set(v, 0, u)
  }
}

const DIAGONAL = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 1, 1).normalize(), new THREE.Vector3(0, 0, 1))

export function Rings({ level = 'idle', still = false }: ObjectProps) {
  const mats = useMemo(() => [chrome(0.12), iridescentChrome(0.55), chrome(0.16)], [])
  const geos = useMemo(
    () => ([0, 1, 2] as const).map((p) => new THREE.TubeGeometry(new EllipseCurve3(1.12, 0.7, p), 260, 0.068, 24, true)),
    [],
  )
  const group = useRef<THREE.Group>(null)
  const drive = useDrive(level, still)
  const qT = useMemo(() => new THREE.Quaternion(), [])
  const e = useMemo(() => new THREE.Euler(), [])

  useFrame((_, dt) => {
    const g = group.current
    if (!g) return
    const { t, on, k, step } = drive(dt)
    // idle: a slow tumble; open: the rings turn to face you along their axis of symmetry
    e.set(0.55 + t * 0.19, 0.4 + t * 0.27, t * 0.07)
    qT.setFromEuler(e)
    qT.slerp(DIAGONAL, on * 0.85)
    g.quaternion.slerp(qT, 1 - Math.exp(-4 * step))
    g.position.x = damp(g.position.x, pointer.x * 0.06, 3, step)
    g.position.y = damp(g.position.y, -pointer.y * 0.05, 3, step)
    g.scale.setScalar(0.86 + k * 0.06)
  })

  return (
    <group ref={group}>
      {geos.map((geo, i) => (
        <mesh key={i} geometry={geo} material={mats[i]} />
      ))}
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

/* ───────────── Research and evaluation: a lens over a field ─────────────
   A lens drifts over a field of points; the points beneath it rise and
   grow, read one by one. Open the band and the lens settles on the centre. */
const GRID = 9
const SPACING = 0.25
const LENS_R = 0.62

export function Lens({ level = 'idle', still = false }: ObjectProps) {
  const dotMat = useMemo(() => chrome(0.18), [])
  const ringMat = useMemo(() => iridescentChrome(0.35), [])
  const glass = useMemo(() => lensGlass(), [])
  const dotGeo = useMemo(() => new THREE.SphereGeometry(0.06, 20, 14), [])
  const field = useMemo(() => {
    const pts: [number, number][] = []
    const h = ((GRID - 1) * SPACING) / 2
    for (let i = 0; i < GRID; i++)
      for (let j = 0; j < GRID; j++) {
        const x = i * SPACING - h
        const z = j * SPACING - h
        if (Math.hypot(x, z) <= h + 0.02) pts.push([x, z])
      }
    return pts
  }, [])
  const dots = useRef<THREE.InstancedMesh>(null)
  const lens = useRef<THREE.Group>(null)
  const plate = useRef<THREE.Group>(null)
  const drive = useDrive(level, still)
  const m4 = useMemo(() => new THREE.Matrix4(), [])
  const pos = useMemo(() => new THREE.Vector3(), [])
  const q = useMemo(() => new THREE.Quaternion(), [])
  const sc = useMemo(() => new THREE.Vector3(), [])
  const lp = useRef({ x: 0, z: 0 })

  useFrame((_, dt) => {
    const p = plate.current
    const L = lens.current
    const D = dots.current
    if (!p || !L || !D) return
    const { t, on, k, step } = drive(dt)
    // lens path: a slow Lissajous over the field, drawn to the centre when open
    const tx = Math.sin(t * 0.42) * 0.62 * (1 - on)
    const tz = Math.sin(t * 0.31 + 1.2) * 0.5 * (1 - on)
    lp.current.x = damp(lp.current.x, tx, 2.4, step)
    lp.current.z = damp(lp.current.z, tz, 2.4, step)
    L.position.set(lp.current.x, 0.42 + on * 0.08, lp.current.z)
    for (let i = 0; i < field.length; i++) {
      const [x, z] = field[i]
      const d = Math.hypot(x - lp.current.x, z - lp.current.z)
      const f = Math.max(0, 1 - d / LENS_R)
      const e = f * f * (3 - 2 * f)
      pos.set(x, 0.02 + e * (0.16 + on * 0.08), z)
      sc.setScalar(1 + e * (0.9 + on * 0.5))
      m4.compose(pos, q, sc)
      D.setMatrixAt(i, m4)
    }
    D.instanceMatrix.needsUpdate = true
    p.rotation.x = damp(p.rotation.x, 0.62 + pointer.y * 0.08, 3, step)
    p.rotation.y = damp(p.rotation.y, -0.35 + pointer.x * 0.2 + Math.sin(t * 0.2) * 0.12, 3, step)
    p.scale.setScalar(1.14 + k * 0.05)
  })

  return (
    <group ref={plate}>
      <instancedMesh ref={dots} args={[dotGeo, dotMat, field.length]} />
      <group ref={lens}>
        <mesh material={ringMat} rotation-x={Math.PI / 2}>
          <torusGeometry args={[LENS_R * 0.72, 0.04, 24, 160]} />
        </mesh>
        <mesh material={glass} rotation-x={-Math.PI / 2} scale={[1, 1, 0.16]}>
          <sphereGeometry args={[LENS_R * 0.71, 64, 32]} />
        </mesh>
      </group>
    </group>
  )
}

/* ───────────── Mission: a balance ─────────────
   Fair decisions: a beam resting on a single point. */
export function Balance({ still = true }: ObjectProps) {
  const mat = useMemo(() => chrome(0.13), [])
  const soft = useMemo(() => chrome(0.22), [])
  const beam = useRef<THREE.Group>(null)
  const drive = useDrive('idle', still)
  useFrame((_, dt) => {
    const { t } = drive(dt)
    if (beam.current) beam.current.rotation.z = -0.025 + Math.sin(t * 0.6) * 0.04
  })
  return (
    <group rotation={[0.18, -0.55, 0]} position={[0, -0.12, 0]}>
      <mesh material={soft} position={[0, -0.86, 0]}>
        <cylinderGeometry args={[0.62, 0.68, 0.08, 96]} />
      </mesh>
      <mesh material={mat} position={[0, -0.3, 0]}>
        <coneGeometry args={[0.26, 1.06, 96]} />
      </mesh>
      <group ref={beam} position={[0, 0.27, 0]}>
        <mesh material={mat} rotation-z={Math.PI / 2}>
          <cylinderGeometry args={[0.036, 0.036, 2.5, 32]} />
        </mesh>
        <mesh material={mat}>
          <sphereGeometry args={[0.085, 32, 24]} />
        </mesh>
        <mesh material={mat} position={[-1.22, 0.24, 0]}>
          <sphereGeometry args={[0.24, 48, 32]} />
        </mesh>
        <mesh material={mat} position={[1.22, 0.24, 0]}>
          <sphereGeometry args={[0.24, 48, 32]} />
        </mesh>
      </group>
    </group>
  )
}

/* ───────────── Vision: reach ─────────────
   A sphere and the rings it sends out: influence that widens,
   region by region. */
export function Reach() {
  const mat = useMemo(() => chrome(0.07), [])
  const ring = useMemo(() => chrome(0.14), [])
  const radii = [0.78, 1.12, 1.46]
  return (
    <group rotation={[1.02, 0, 0.08]} position={[0, 0.06, 0]}>
      <mesh material={mat} position={[0, 0, -0.34]}>
        <sphereGeometry args={[0.38, 96, 64]} />
      </mesh>
      {radii.map((r, i) => (
        <mesh key={r} material={ring} position={[0, 0, i * 0.06]}>
          <torusGeometry args={[r, 0.034 - i * 0.004, 20, 220]} />
        </mesh>
      ))}
    </group>
  )
}
