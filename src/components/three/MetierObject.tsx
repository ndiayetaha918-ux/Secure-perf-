import { useEffect, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import type { MetierKey } from '../../content/types'
import { Studio } from './studio'
import { Handshake, Loupe, Strata, type Level } from './objects'

export type { Level }

const coarse = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches

/** One métier object in its own small canvas, rendered only while on screen. */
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

  useEffect(() => {
    const el = wrap.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: '60px' })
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
        {kind === 'conseil' && <Handshake level={level} still={still} />}
        {kind === 'formation' && <Strata level={level} still={still} />}
        {kind === 'recherche' && <Loupe level={level} still={still} />}
      </Canvas>
    </div>
  )
}
