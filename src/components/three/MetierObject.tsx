import { useEffect, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { Studio } from './studio'
import { Dialogue, Loupe, Strata, type Level } from './objects'
import { Eye, Target } from './emblems'

export type { Level }
export type ObjectKind = 'conseil' | 'formation' | 'recherche' | 'mission' | 'vision'

const coarse = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches

/**
 * One metal object in its own small canvas, rendered only while on screen.
 * Its entrance plays the first time it is seen.
 */
export default function MetierObject({
  kind,
  level,
  still = false,
  className,
}: {
  kind: ObjectKind
  level: Level
  still?: boolean
  className?: string
}) {
  const wrap = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = wrap.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: '0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <div ref={wrap} className={className}>
      <Canvas
        frameloop={visible ? 'always' : 'never'}
        resize={{ offsetSize: true }}
        dpr={coarse ? [1, 1.5] : [1, 1.75]}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        camera={{ fov: 30, position: [0, 0, 6.4] }}
        style={{ pointerEvents: 'none' }}
        aria-hidden
      >
        <Studio />
        {kind === 'conseil' && <Dialogue level={level} still={still} />}
        {kind === 'formation' && <Strata level={level} still={still} />}
        {kind === 'recherche' && <Loupe level={level} still={still} />}
        {kind === 'mission' && <Target level={level} still={still} />}
        {kind === 'vision' && <Eye level={level} still={still} />}
      </Canvas>
    </div>
  )
}
