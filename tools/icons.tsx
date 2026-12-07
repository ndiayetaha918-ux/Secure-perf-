/**
 * Development tool, not part of the site build.
 * Renders one 3D object alone on a transparent canvas:
 *   /tools/icons.html?kind=mission|vision|conseil|formation|recherche&level=idle|on&frames=n
 * scripts/render-icons.cjs screenshots it to produce the still icons in src/assets/icons/.
 */
import { createRoot } from 'react-dom/client'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useRef } from 'react'
import { Studio } from '../src/components/three/studio'
import { Dialogue, Loupe, Strata, type Level } from '../src/components/three/objects'
import { Eye, Target } from '../src/components/three/emblems'

const q = new URLSearchParams(window.location.search)
const kind = q.get('kind') ?? 'mission'
const level = (q.get('level') ?? 'idle') as Level
/** How many frames to run before the capture (60 a second): lets the entrance finish, or catches it midway. */
const frames = Number(q.get('frames') ?? 200)

function Ready() {
  const n = useRef(0)
  const gl = useThree((s) => s.gl)
  useFrame(() => {
    n.current++
    if (n.current === frames) {
      // what one frame costs, for review
      Object.assign(window, { __ready: true, __triangles: gl.info.render.triangles, __calls: gl.info.render.calls })
    }
  })
  return null
}

function Scene() {
  return (
    <>
      <Studio />
      {kind === 'mission' && <Target level={level} />}
      {kind === 'vision' && <Eye level={level} />}
      {kind === 'conseil' && <Dialogue level={level} />}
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
