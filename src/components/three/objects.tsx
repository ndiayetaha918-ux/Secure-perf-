import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js'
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

/* ───────────── Advisory: a handshake ─────────────
   Two hands meeting, in chrome. The shape is the "handshake" icon from
   Phosphor Icons (MIT, phosphoricons.com), extruded with a rounded bevel; its
   sides catch the aurora of the studio, so the colour sits on the contour. */
const HANDSHAKE_D =
  'M254.3,107.91,228.78,56.85a16,16,0,0,0-21.47-7.15L182.44,62.13,130.05,48.27a8.14,8.14,0,0,0-4.1,0L73.56,62.13,48.69,49.7a16,16,0,0,0-21.47,7.15L1.7,107.9a16,16,0,0,0,7.15,21.47l27,13.51,55.49,39.63a8.06,8.06,0,0,0,2.71,1.25l64,16a8,8,0,0,0,7.6-2.1l40-40,15.08-15.08,26.42-13.21a16,16,0,0,0,7.15-21.46Zm-54.89,33.37L165,113.72a8,8,0,0,0-10.68.61C136.51,132.27,116.66,130,104,122L147.24,80h31.81l27.21,54.41Zm-41.87,41.86L99.42,168.61l-49.2-35.14,28-56L128,64.28l9.8,2.59-45,43.68-.08.09a16,16,0,0,0,2.72,24.81c20.56,13.13,45.37,11,64.91-5L188,152.66Zm-25.72,34.8a8,8,0,0,1-7.75,6.06,8.13,8.13,0,0,1-1.95-.24L80.41,213.33a7.89,7.89,0,0,1-2.71-1.25L51.35,193.26a8,8,0,0,1,9.3-13l25.11,17.94L126,208.24A8,8,0,0,1,131.82,217.94Z'

function handshakeGeometry() {
  const svg = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256"><path d="${HANDSHAKE_D}"/></svg>`)
  const shapes = svg.paths.flatMap((p) => p.toShapes())
  const geo = new THREE.ExtrudeGeometry(shapes, {
    depth: 22,
    bevelEnabled: true,
    bevelThickness: 7,
    bevelSize: 2.6,
    bevelSegments: 8,
    curveSegments: 28,
  })
  geo.rotateX(Math.PI) // SVG y runs down
  geo.center()
  geo.scale(2.5 / 256, 2.5 / 256, 2.5 / 256)
  geo.computeVertexNormals()
  return geo
}

export function Handshake({ level = 'idle', still = false }: ObjectProps) {
  // faces in chrome, sides with the thin-film sheen: the colour runs along the outline
  const mats = useMemo(() => [chrome(0.3), iridescentChrome(0.7)], [])
  const geo = useMemo(handshakeGeometry, [])
  const group = useRef<THREE.Group>(null)
  const drive = useDrive(level, still)

  useFrame((_, dt) => {
    const g = group.current
    if (!g) return
    const { t, on, k, step } = drive(dt)
    // a slow, small sway; open, it turns to face you
    const ry = (-0.2 + Math.sin(t * 0.45) * 0.16) * (1 - on * 0.85)
    const rx = (0.3 + Math.sin(t * 0.33) * 0.05) * (1 - on * 0.6)
    g.rotation.y = damp(g.rotation.y, ry + pointer.x * 0.12, 3, step)
    g.rotation.x = damp(g.rotation.x, rx + pointer.y * 0.08, 3, step)
    g.rotation.z = damp(g.rotation.z, -0.06 + Math.sin(t * 0.4) * 0.02, 3, step)
    g.position.y = Math.sin(t * 0.8) * 0.03
    g.scale.setScalar(0.98 + k * 0.06)
  })

  return (
    <group ref={group}>
      <mesh geometry={geo} material={mats} />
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
   A chrome rim with a clear coated lens (the thin-film sheen shows at its
   edge) and a graphite handle. It sways a little; open, it turns to you. */
export function Loupe({ level = 'idle', still = false }: ObjectProps) {
  const rimMat = useMemo(() => iridescentChrome(0.55), [])
  const metal = useMemo(() => chrome(0.14), [])
  const grip = useMemo(() => new THREE.MeshStandardMaterial({ color: '#232327', metalness: 0.65, roughness: 0.32, envMapIntensity: 1.3 }), [])
  const glass = useMemo(() => lensGlass(), [])
  const group = useRef<THREE.Group>(null)
  const drive = useDrive(level, still)

  useFrame((_, dt) => {
    const g = group.current
    if (!g) return
    const { t, on, k, step } = drive(dt)
    const ry = (0.5 + Math.sin(t * 0.42) * 0.22) * (1 - on * 0.85)
    const rx = (-0.12 + Math.sin(t * 0.31) * 0.06) * (1 - on * 0.6)
    g.rotation.y = damp(g.rotation.y, ry + pointer.x * 0.12, 3, step)
    g.rotation.x = damp(g.rotation.x, rx + pointer.y * 0.08, 3, step)
    g.position.y = Math.sin(t * 0.75) * 0.03
    g.scale.setScalar(0.96 + k * 0.06)
  })

  return (
    <group ref={group}>
      {/* the whole glass leans so the handle points down and to the right */}
      <group rotation-z={0.72} position={[-0.32, 0.3, 0]}>
        <mesh material={rimMat}>
          <torusGeometry args={[0.66, 0.085, 40, 160]} />
        </mesh>
        <mesh material={glass} scale={[1, 1, 0.13]}>
          <sphereGeometry args={[0.62, 64, 32]} />
        </mesh>
        {/* collar, handle, end cap */}
        <mesh material={metal} position={[0, -0.86, 0]}>
          <cylinderGeometry args={[0.1, 0.12, 0.24, 48]} />
        </mesh>
        <mesh material={grip} position={[0, -1.46, 0]}>
          <cylinderGeometry args={[0.13, 0.11, 0.98, 48]} />
        </mesh>
        <mesh material={metal} position={[0, -1.95, 0]}>
          <sphereGeometry args={[0.13, 32, 16]} />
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
