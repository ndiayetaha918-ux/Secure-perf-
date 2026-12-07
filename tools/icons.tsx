/**
 * Development tool, not part of the site build.
 * Renders one 3D object alone on a transparent canvas:
 *   /tools/icons.html?kind=mission|vision|conseil|formation|recherche&level=idle|on&t=seconds
 * scripts/render-icons.cjs screenshots it to produce the still icons in src/assets/icons/.
 */
import { createRoot } from 'react-dom/client'
import { Canvas, useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { Studio } from '../src/components/three/studio'
import { Balance, Handshake, Loupe, Strata, Reach, type Level } from '../src/components/three/objects'

const q = new URLSearchParams(window.location.search)
const kind = q.get('kind') ?? 'mission'
const level = (q.get('level') ?? 'idle') as Level

function Ready() {
  const n = useRef(0)
  useFrame(() => {
    n.current++
    if (n.current === 90) (window as unknown as { __ready: boolean }).__ready = true
  })
  return null
}

function Scene() {
  return (
    <>
      <Studio />
      {kind === 'mission' && <Balance still />}
      {kind === 'vision' && <Reach />}
      {kind === 'conseil' && <Handshake level={level} />}
      {kind === 'formation' && <Strata level={level} />}
      {kind === 'recherche' && <Loupe level={level} />}
      <Ready />
    </>
  )
}

createRoot(document.getElementById('stage')!).render(
  <Canvas dpr={1} gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }} camera={{ fov: 30, position: [0, 0, 6.4] }}>
    <Scene />
  </Canvas>,
)
