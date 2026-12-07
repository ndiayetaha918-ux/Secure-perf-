import { lazy, Suspense, useEffect, useMemo, useState, type RefObject } from 'react'
import { useReducedMotion } from '../../lib/media'
import { cn } from '../../lib/cn'
import type { Level, ObjectKind } from './MetierObject'

const MetierObject = lazy(() => import('./MetierObject'))

/** Checked once, and the probe context is released straight away. */
let webgl: boolean | null = null
function hasWebGL() {
  if (webgl !== null) return webgl
  try {
    const c = document.createElement('canvas')
    const ctx = (c.getContext('webgl2') || c.getContext('webgl')) as WebGLRenderingContext | null
    webgl = !!ctx
    ctx?.getExtension('WEBGL_lose_context')?.loseContext()
  } catch {
    webgl = false
  }
  return webgl
}

/** True once `ref` comes within `margin` of the screen: the moment to load the 3D code. */
export function useNear(ref: RefObject<Element | null>, margin = '900px 0px') {
  const [near, setNear] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || near) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setNear(true)
          io.disconnect()
        }
      },
      { rootMargin: margin },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [ref, margin, near])
  return near
}

/** A metal object, or a still metal disc where WebGL is missing. */
export function ObjectSlot({ kind, level, mount, className }: { kind: ObjectKind; level: Level; mount: boolean; className?: string }) {
  const reduced = useReducedMotion()
  const gl = useMemo(() => hasWebGL(), [])
  if (!gl) {
    return (
      <div className={cn('grid place-items-center', className)}>
        <div
          className="aspect-square w-1/2 rounded-full"
          style={{ background: 'radial-gradient(circle at 35% 30%, #fff, #a9a9ae 30%, #2b2b30 62%, #0b0b0c 75%), #111' }}
        />
      </div>
    )
  }
  if (!mount) return <div className={className} />
  return (
    <Suspense fallback={<div className={className} />}>
      <MetierObject kind={kind} level={level} still={reduced} className={className} />
    </Suspense>
  )
}
