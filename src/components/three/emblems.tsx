import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { chrome, iridescentChrome, satin } from './studio'
import { almond, annulus, boss, circle, easeOutBack, relief, ring, span } from './relief'
import { damp, pointer, useDrive, type ObjectProps } from './objects'

/* ───────────── Mission: a target, and the arrow that reaches it ─────────────
   The target is made like the logo mark: a proud polished rim, a satin plate,
   and its rings in relief. On arrival it turns to face the shot, the arrow flies
   in and strikes the centre, the target gives a little and the shaft quivers.
   Hovering the card looses the arrow again. */
const TARGET_R = 1.1

export function Target({ level = 'idle', still = false }: ObjectProps) {
  const rimMat = useMemo(() => iridescentChrome(0.6), [])
  const plateMat = useMemo(() => satin(), [])
  const polished = useMemo(() => chrome(0.08), [])
  const headMat = useMemo(() => iridescentChrome(0.8), [])
  const body = useMemo(() => relief((e) => circle(TARGET_R - e), { rim: 0.12, depth: 0.2, bevel: 0.06 }), [])
  const rings = useMemo(() => [boss(annulus(0.74, 0.62), 0.035, 0.03), boss(annulus(0.44, 0.33), 0.035, 0.03)], [])
  const fin = useMemo(() => {
    // x runs along the shaft, y away from it
    const s = new THREE.Shape()
    s.moveTo(0, 0)
    s.lineTo(0.32, 0)
    s.lineTo(0.27, 0.05)
    s.quadraticCurveTo(0.15, 0.12, 0.03, 0.115)
    s.lineTo(0, 0.1)
    s.lineTo(0, 0)
    return boss(s, 0.006, 0.008, 8)
  }, [])

  const group = useRef<THREE.Group>(null)
  const target = useRef<THREE.Group>(null)
  const arrow = useRef<THREE.Group>(null)
  const quiver = useRef<THREE.Group>(null)
  const drive = useDrive(level, still)
  const shot = useRef(0.75) // when the current arrow is loosed, on the life clock
  const wasOn = useRef(false)

  // the arrow flies along this line and stays in the target along it
  const out = useMemo(() => new THREE.Vector3(0.42, 0.34, 1).normalize(), [])
  const orient = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), out), [out])
  const hitZ = body.plateTop + 0.02

  useFrame((_, dt) => {
    const g = group.current
    if (!g || !target.current || !arrow.current || !quiver.current) return
    const { t, life, on, k, step } = drive(dt)
    if (level === 'on' && !wasOn.current && life > 2) shot.current = life + 0.05
    wasOn.current = level === 'on'

    // entrance: the target turns in and settles
    const pt = easeOutBack(span(life, 0, 0.8), 1.4)
    target.current.scale.setScalar(Math.max(0.001, pt))
    target.current.rotation.y = (1 - pt) * -1.4

    // flight: fast, slightly accelerating, then embedded 0.12 deep
    const since = life - shot.current
    const f = span(since, 0, 0.38)
    const dist = still ? -0.12 : (1 - f ** 1.25) * 5.2 - 0.12 * f
    arrow.current.position.set(out.x * dist, out.y * dist, hitZ + out.z * dist)
    arrow.current.visible = since > -0.01 || still

    // impact: the target gives, the shaft quivers
    const hit = since - 0.38
    const knock = still ? 0 : ring(hit, 11, 4.2)
    const shiver = still ? 0 : ring(hit, 46, 5.5)
    target.current.position.z = -Math.max(0, knock) * 0.08
    target.current.rotation.x = knock * 0.05
    quiver.current.rotation.x = shiver * 0.05
    quiver.current.rotation.y = shiver * 0.035

    // a slow sway; the card's hover turns it a little toward you
    const ry = (0.58 + Math.sin(t * 0.4) * 0.12) * (1 - on * 0.5)
    g.rotation.y = damp(g.rotation.y, ry + pointer.x * 0.1, 3, step)
    g.rotation.x = damp(g.rotation.x, -0.1 + Math.sin(t * 0.3) * 0.04 + pointer.y * 0.06, 3, step)
    g.position.y = Math.sin(t * 0.7) * 0.025
    g.scale.setScalar(0.94 + k * 0.05)
  })

  return (
    <group ref={group} position={[-0.25, -0.05, 0]}>
      <group ref={target}>
        <mesh geometry={body.rim} material={rimMat} />
        <mesh geometry={body.plate} material={plateMat} />
        {rings.map((geo, i) => (
          <mesh key={i} geometry={geo} material={polished} position={[0, 0, body.plateTop]} />
        ))}
        <mesh material={rimMat} position={[0, 0, body.plateTop]} scale={[1, 1, 0.45]}>
          <sphereGeometry args={[0.15, 48, 24]} />
        </mesh>
        {/* the arrow, oriented once along its line of flight */}
        <group ref={arrow} quaternion={orient}>
          <group ref={quiver}>
            {/* head at the origin, shaft running back along +z */}
            <mesh material={headMat} position={[0, 0, 0.11]} rotation-x={-Math.PI / 2}>
              <coneGeometry args={[0.065, 0.22, 40]} />
            </mesh>
            <mesh material={polished} position={[0, 0, 1.0]} rotation-x={Math.PI / 2}>
              <cylinderGeometry args={[0.026, 0.026, 1.6, 24]} />
            </mesh>
            {[0, 1, 2].map((i) => (
              <group key={i} position={[0, 0, 1.5]} rotation-z={(i * Math.PI * 2) / 3}>
                <mesh geometry={fin} material={rimMat} rotation-y={-Math.PI / 2} position={[0, 0.024, 0]} />
              </group>
            ))}
            <mesh material={polished} position={[0, 0, 1.82]}>
              <sphereGeometry args={[0.035, 24, 12]} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  )
}

/* ───────────── Vision: an eye ─────────────
   An almond-shaped rim with the iris and its ridges in relief, and a dark
   glossy pupil. It opens on arrival and looks about, then follows the pointer
   and blinks now and then. */
export function Eye({ level = 'idle', still = false }: ObjectProps) {
  const rimMat = useMemo(() => iridescentChrome(0.65), [])
  const plateMat = useMemo(() => satin(), [])
  const polished = useMemo(() => chrome(0.08), [])
  const pupilMat = useMemo(
    () => new THREE.MeshPhysicalMaterial({ color: '#0d0d10', metalness: 0.4, roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 1.6 }),
    [],
  )
  const body = useMemo(() => relief(almond(2.7, 1.42), { rim: 0.12, depth: 0.2, bevel: 0.055 }), [])
  const iris = useMemo(() => relief((e) => circle(0.5 - e), { rim: 0.075, depth: 0.08, plateDepth: 0.04, bevel: 0.03 }), [])
  const ridge = useMemo(() => {
    const s = new THREE.Shape()
    s.moveTo(-0.012, 0.21)
    s.lineTo(0.012, 0.21)
    s.lineTo(0.008, 0.38)
    s.lineTo(-0.008, 0.38)
    s.lineTo(-0.012, 0.21)
    return boss(s, 0.012, 0.01, 2)
  }, [])

  const group = useRef<THREE.Group>(null)
  const lid = useRef<THREE.Group>(null)
  const look = useRef<THREE.Group>(null)
  const gaze = useRef({ x: 0, y: 0 })
  const drive = useDrive(level, still)

  useFrame((_, dt) => {
    const g = group.current
    if (!g || !lid.current || !look.current) return
    const { t, life, on, k, step } = drive(dt)

    // entrance: the eye opens, glances left then right, then settles
    const open = easeOutBack(span(life, 0.1, 0.7), 1.2)
    let gx = 0
    let gy = 0
    if (life < 2.6) {
      gx = Math.sin(span(life, 0.7, 1.8) * Math.PI * 2) * -0.28 * (1 - span(life, 2.1, 0.5))
    } else {
      // then the pointer, with small drifts of its own
      gx = pointer.x * 0.3 + Math.sin(t * 0.37) * 0.05
      gy = -pointer.y * 0.09 + Math.sin(t * 0.53) * 0.02
    }
    gaze.current.x = damp(gaze.current.x, Math.max(-0.3, Math.min(0.3, gx)), 6, step)
    gaze.current.y = damp(gaze.current.y, Math.max(-0.09, Math.min(0.09, gy)), 6, step)
    look.current.position.set(gaze.current.x, gaze.current.y, body.plateTop)

    // a blink every few seconds, quick
    const cycle = (life - 3) % 5.2
    const blink = still || life < 3 ? 0 : Math.max(0, 1 - Math.abs(cycle - 0.09) / 0.09)
    lid.current.scale.y = Math.max(0.04, open * (1 - blink * 0.94))

    const ry = (-0.3 + Math.sin(t * 0.4) * 0.12) * (1 - on * 0.7)
    g.rotation.y = damp(g.rotation.y, ry + pointer.x * 0.1, 3, step)
    g.rotation.x = damp(g.rotation.x, 0.12 + Math.sin(t * 0.32) * 0.04 + pointer.y * 0.06, 3, step)
    g.position.y = Math.sin(t * 0.7) * 0.025
    g.scale.setScalar(0.92 + k * 0.05)
  })

  return (
    <group ref={group}>
      <group ref={lid}>
        <mesh geometry={body.rim} material={rimMat} />
        <mesh geometry={body.plate} material={plateMat} />
        <group ref={look}>
          <mesh geometry={iris.rim} material={rimMat} />
          <mesh geometry={iris.plate} material={polished} />
          {Array.from({ length: 18 }, (_, i) => (
            <mesh key={i} geometry={ridge} material={plateMat} rotation-z={(i / 18) * Math.PI * 2} position={[0, 0, iris.plateTop]} />
          ))}
          <mesh material={pupilMat} position={[0, 0, iris.plateTop]} scale={[1, 1, 0.5]}>
            <sphereGeometry args={[0.19, 48, 24]} />
          </mesh>
          {/* a catchlight */}
          <mesh material={polished} position={[0.07, 0.08, iris.plateTop + 0.08]}>
            <sphereGeometry args={[0.028, 16, 8]} />
          </mesh>
        </group>
      </group>
    </group>
  )
}
