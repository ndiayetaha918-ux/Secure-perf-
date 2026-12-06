import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, Lightformer, RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js'
import { BRANCH_BOTTOM, BRANCH_TOP, MARK_CENTER } from '../logo/paths'
import type { MetierKey } from '../../content/types'

export type Level = 'idle' | 'on' | 'off'

/* One pointer for every object: they lean a little toward the cursor. */
const pointer = { x: 0, y: 0 }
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

const damp = (a: number, b: number, lambda: number, dt: number) => THREE.MathUtils.damp(a, b, lambda, dt)
const levelValue = (l: Level) => (l === 'on' ? 1 : l === 'off' ? -1 : 0)

/* Polished metal, lit only by the studio below: the colour comes from the light. */
function useChrome(roughness = 0.13) {
  return useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#ebebef',
        metalness: 1,
        roughness,
        clearcoat: 0.7,
        clearcoatRoughness: 0.12,
        envMapIntensity: 1.45,
      }),
    [roughness],
  )
}

/** The studio: a white top strip, a warm seal-red key, a cool rim, a ring for round highlights. */
function Studio() {
  return (
    <Environment resolution={256} frames={1}>
      <color attach="background" args={['#141417']} />
      {/* broad soft key from above the camera: gives the metal its silver body */}
      <Lightformer form="rect" intensity={1.35} color="#f4f2ee" position={[0, 1.1, 7]} scale={[11, 3.2, 1]} />
      <Lightformer form="rect" intensity={0.9} color="#ffd9cf" position={[-3.5, -1.6, 6]} scale={[3, 2, 1]} />
      <Lightformer form="rect" intensity={2.6} color="#ffffff" position={[0, 5, -1]} rotation-x={Math.PI / 2} scale={[10, 2, 1]} />
      {/* the seal-red key and a cool rim: the colour lives in the reflections */}
      <Lightformer form="rect" intensity={4} color="#ff5232" position={[-5, 0.4, 1.5]} rotation-y={Math.PI / 2} scale={[3, 5, 1]} />
      <Lightformer form="rect" intensity={2.2} color="#aebfff" position={[5, 0.8, -0.5]} rotation-y={-Math.PI / 2} scale={[2.5, 6, 1]} />
      <Lightformer form="ring" intensity={2.2} color="#ffffff" position={[2, 1.5, 5]} scale={1.6} />
      <Lightformer form="rect" intensity={0.9} color="#ffffff" position={[0, -5, 1]} rotation-x={-Math.PI / 2} scale={[10, 10, 1]} />
    </Environment>
  )
}

/** Advisory: the two branches of the mark, in metal, slowly revolving around each other. */
function Branches({ level, still }: { level: Level; still: boolean }) {
  const chrome = useChrome(0.12)
  const [geoA, geoB] = useMemo(() => {
    const loader = new SVGLoader()
    const make = (d: string) => {
      const data = loader.parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`)
      const shapes = data.paths[0].toShapes()
      const g = new THREE.ExtrudeGeometry(shapes, {
        depth: 26,
        bevelEnabled: true,
        bevelThickness: 8,
        bevelSize: 5,
        bevelSegments: 10,
        curveSegments: 36,
      })
      g.translate(-MARK_CENTER.x, -MARK_CENTER.y, -13)
      g.computeVertexNormals()
      return g
    }
    return [make(BRANCH_TOP), make(BRANCH_BOTTOM)]
  }, [])
  const group = useRef<THREE.Group>(null)
  const a = useRef<THREE.Mesh>(null)
  const b = useRef<THREE.Mesh>(null)
  const k = useRef(0)
  const clock = useRef(0)

  useFrame((_, dt) => {
    if (!group.current || !a.current || !b.current) return
    const step = Math.min(dt, 0.05)
    if (!still) clock.current += step
    const t = clock.current
    k.current = damp(k.current, levelValue(level), 3.2, step)
    const on = Math.max(0, k.current)
    const R = 16 * (1 - on * 0.85)
    const th = t * 0.75
    const z = 14 * Math.sin(t * 0.5) * (1 - on)
    a.current.position.set(R * Math.cos(th), R * Math.sin(th), z)
    b.current.position.set(-R * Math.cos(th), -R * Math.sin(th), -z)
    group.current.rotation.y = damp(group.current.rotation.y, Math.sin(t * 0.32) * 0.6 * (1 - on * 0.7) + pointer.x * 0.2, 4, step)
    group.current.rotation.x = damp(group.current.rotation.x, 0.06 + pointer.y * 0.12, 4, step)
    const s = 0.0088 * (0.8 + k.current * 0.2)
    group.current.scale.set(s, -s, s)
  })

  return (
    <group ref={group}>
      <mesh ref={a} geometry={geoA} material={chrome} />
      <mesh ref={b} geometry={geoB} material={chrome} />
    </group>
  )
}

/** Training: four slabs stacked like levels, twisting gently and lifting apart when opened. */
function Strata({ level, still }: { level: Level; still: boolean }) {
  const chrome = useChrome(0.16)
  const sizes = [2.15, 1.65, 1.15, 0.66]
  const refs = useRef<(THREE.Mesh | null)[]>([])
  const group = useRef<THREE.Group>(null)
  const k = useRef(0)
  const clock = useRef(0)

  useFrame((_, dt) => {
    if (!group.current) return
    const step = Math.min(dt, 0.05)
    if (!still) clock.current += step
    const t = clock.current
    k.current = damp(k.current, levelValue(level), 3.2, step)
    const on = Math.max(0, k.current)
    refs.current.forEach((m, i) => {
      if (!m) return
      const gap = 0.07 + 0.035 * Math.sin(t * 0.9 + i * 0.7) + on * 0.16
      m.position.y = (i - 1.5) * (0.24 + gap)
      m.rotation.y = (i % 2 ? 1 : -1) * (Math.sin(t * 0.35 + i) * 0.35) * (1 - on * 0.6) + i * 0.2 * (1 - on)
    })
    group.current.rotation.y = damp(group.current.rotation.y, t * 0.12 + pointer.x * 0.25, 3, step)
    group.current.rotation.x = damp(group.current.rotation.x, 0.5 + pointer.y * 0.1, 3, step)
    group.current.scale.setScalar(0.8 + k.current * 0.2)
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
          material={chrome}
        />
      ))}
    </group>
  )
}

/** Research and evaluation: a mirror sphere held in two gimbal rings; a red bead takes the measure. */
function Gimbal({ level, still }: { level: Level; still: boolean }) {
  const mirror = useChrome(0.04)
  const ringMat = useChrome(0.18)
  const bead = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#e0452b', emissive: '#e0452b', emissiveIntensity: 1.6, roughness: 0.3 }),
    [],
  )
  const group = useRef<THREE.Group>(null)
  const r1 = useRef<THREE.Group>(null)
  const r2 = useRef<THREE.Group>(null)
  const b = useRef<THREE.Mesh>(null)
  const k = useRef(0)
  const ph = useRef({ a: 0, b: 0, c: 0 })

  useFrame((_, dt) => {
    if (!group.current || !r1.current || !r2.current || !b.current) return
    const step = Math.min(dt, 0.05)
    k.current = damp(k.current, levelValue(level), 3.2, step)
    const on = Math.max(0, k.current)
    const speed = still ? 0 : 1 + on * 0.9
    ph.current.a += step * 0.42 * speed
    ph.current.b += step * 0.58 * speed
    ph.current.c += step * 1.25 * speed
    r1.current.rotation.set(ph.current.a, 0.4, 0)
    r2.current.rotation.set(0.9, ph.current.b, 0.5)
    const R = 1.24
    b.current.position.set(R * Math.cos(ph.current.c), R * Math.sin(ph.current.c), 0)
    group.current.rotation.y = damp(group.current.rotation.y, pointer.x * 0.3, 3, step)
    group.current.rotation.x = damp(group.current.rotation.x, pointer.y * 0.2, 3, step)
    group.current.scale.setScalar(0.8 + k.current * 0.2)
    bead.emissiveIntensity = 1.2 + on * 1.4
  })

  return (
    <group ref={group}>
      <mesh material={mirror}>
        <sphereGeometry args={[0.7, 96, 96]} />
      </mesh>
      <group ref={r1}>
        <mesh material={ringMat}>
          <torusGeometry args={[1.24, 0.03, 32, 220]} />
        </mesh>
        <mesh ref={b} material={bead}>
          <sphereGeometry args={[0.065, 32, 32]} />
        </mesh>
      </group>
      <group ref={r2}>
        <mesh material={ringMat}>
          <torusGeometry args={[1.02, 0.024, 32, 200]} />
        </mesh>
      </group>
    </group>
  )
}

export default function MetierObject({
  kind,
  level,
  still = false,
  className,
}: {
  kind: MetierKey
  level: Level
  still?: boolean
  className?: string
}) {
  const wrap = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)

  // Render only while on screen.
  useEffect(() => {
    const el = wrap.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: '80px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <div ref={wrap} className={className}>
      <Canvas
        frameloop={visible ? 'always' : 'never'}
        dpr={[1, 1.75]}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        camera={{ fov: 30, position: [0, 0, 6.4] }}
        style={{ pointerEvents: 'none' }}
        aria-hidden
      >
        <Studio />
        {kind === 'conseil' && <Branches level={level} still={still} />}
        {kind === 'formation' && <Strata level={level} still={still} />}
        {kind === 'recherche' && <Gimbal level={level} still={still} />}
      </Canvas>
    </div>
  )
}
