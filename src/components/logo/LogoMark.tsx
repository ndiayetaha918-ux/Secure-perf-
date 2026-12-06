import { forwardRef, useCallback, useId, useImperativeHandle, useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { BRANCH_BOTTOM, BRANCH_TOP, MARK_CENTER, MARK_VIEWBOX } from './paths'
import { prefersReducedMotion } from '../../lib/media'
import { cn } from '../../lib/cn'

const CX = MARK_CENTER.x
const CY = MARK_CENTER.y

/* ──────────────────────────────────────────────────────────────
   The intro is one continuous motion, precomputed once.
   Each branch sits at offset w(t) from the logo centre (the other at −w),
   and the pair turns as one rigid body by φ(t):

     r(t) = R0·(1−t)³                         fast arrival, exact landing
     α'(t) ∝ (1−t)^1.6 / ((r/ρ)² + 1)          barely turns while far, spins
                                               once the branches meet, then brakes
     w = r·(cos(π+α), sin(π+α))                upper branch enters from the left
     φ = α − α_total                           ends at 0: the exact logo

   So the branches arrive from opposite sides, overlap and cross,
   revolve around each other, and settle on the drawn mark.
   ────────────────────────────────────────────────────────────── */
const N = 480
function buildOrbit(turns: number, R0: number, rho: number) {
  const r = new Float64Array(N + 1)
  const a = new Float64Array(N + 1)
  const w = new Float64Array(N + 1)
  for (let i = 0; i <= N; i++) {
    const t = i / N
    r[i] = R0 * Math.pow(1 - t, 3)
    const q = r[i] / rho
    w[i] = Math.pow(1 - t, 1.6) / (q * q + 1)
  }
  let acc = 0
  for (let i = 1; i <= N; i++) {
    acc += (w[i] + w[i - 1]) / 2 / N
    a[i] = acc
  }
  const total = turns * Math.PI * 2
  for (let i = 0; i <= N; i++) a[i] *= total / acc
  return { r, a, total }
}
const ORBIT = buildOrbit(1, 1150, 72)
const SHORT_ORBIT = buildOrbit(1, 180, 60)

function sample(o: ReturnType<typeof buildOrbit>, t: number) {
  const x = Math.min(Math.max(t, 0), 1) * N
  const i = Math.min(N - 1, Math.floor(x))
  const f = x - i
  return { r: o.r[i] + (o.r[i + 1] - o.r[i]) * f, a: o.a[i] + (o.a[i + 1] - o.a[i]) * f }
}

export interface LogoMarkHandle {
  /** Plays the assembly. `short` is the quick version used on hover. */
  play: (opts?: { delay?: number; short?: boolean; onLock?: () => void }) => gsap.core.Timeline | null
  /** Pointer influence, −1…1 on both axes. */
  setPointer: (nx: number, ny: number) => void
  /** 0…1: the branches part as the hero scrolls away. */
  setSpread: (s: number) => void
}

interface Props {
  className?: string
  /** Start hidden (off-stage) until play() is called. */
  waitForPlay?: boolean
  /** Draw the light that runs around the outline when the mark locks. */
  trace?: boolean
  /** Metal sheen fill rather than flat bone. */
  metal?: boolean
  title?: string
}

export const LogoMark = forwardRef<LogoMarkHandle, Props>(function LogoMark(
  { className, waitForPlay = false, trace = false, metal = false, title },
  ref,
) {
  const uid = useId().replace(/:/g, '')
  const gA = useRef<SVGGElement>(null)
  const gB = useRef<SVGGElement>(null)
  const ghosts = useRef<(SVGGElement | null)[]>([])
  const traceRefs = useRef<(SVGPathElement | null)[]>([])
  const sheenStop = useRef<SVGLinearGradientElement>(null)
  const glow = useRef<SVGCircleElement>(null)
  const pair = useRef<SVGGElement>(null)
  const tlRef = useRef<gsap.core.Timeline | null>(null)
  const state = useRef({ t: waitForPlay ? 0 : 1, short: false, nx: 0, ny: 0, spread: 0 })

  const render = useCallback(() => {
    const s = state.current
    const o = s.short ? SHORT_ORBIT : ORBIT
    const write = (t: number, a: SVGGElement | null, b: SVGGElement | null) => {
      if (!a || !b) return
      const { r, a: ang } = sample(o, t)
      const alpha = Math.PI + ang
      // pointer + scroll influence (pure offsets, no layout)
      const px = s.nx * 5 - s.spread * 34
      const py = s.ny * 4 - s.spread * 18
      const wx = r * Math.cos(alpha) + px
      const wy = r * Math.sin(alpha) + py
      const phi = ((ang - o.total) * 180) / Math.PI + s.nx * 2.2 + s.spread * 14
      a.setAttribute('transform', `translate(${wx.toFixed(2)} ${wy.toFixed(2)}) rotate(${phi.toFixed(3)} ${CX} ${CY})`)
      b.setAttribute('transform', `translate(${(-wx).toFixed(2)} ${(-wy).toFixed(2)}) rotate(${phi.toFixed(3)} ${CX} ${CY})`)
    }
    write(s.t, gA.current, gB.current)
    // speed trails while the pair is still travelling
    const g = ghosts.current
    for (let k = 0; k < 2; k++) {
      const ga = g[k * 2]
      const gb = g[k * 2 + 1]
      if (!ga || !gb) continue
      const lag = (k + 1) * 0.022
      const visible = s.t < 0.995 && s.t > lag
      const op = visible ? (k === 0 ? 0.22 : 0.1) * Math.pow(1 - s.t, 0.6) : 0
      ga.style.opacity = gb.style.opacity = String(op)
      if (visible) write(s.t - lag, ga, gb)
    }
  }, [])

  useLayoutEffect(() => {
    render()
  }, [render])

  useImperativeHandle(
    ref,
    () => ({
      play: ({ delay = 0, short = false, onLock } = {}) => {
        tlRef.current?.kill()
        const s = state.current
        if (prefersReducedMotion()) {
          s.t = 1
          render()
          onLock?.()
          return null
        }
        s.short = short
        s.t = 0
        render()
        const tl = gsap.timeline({ delay })
        tl.to(s, { t: 1, duration: short ? 0.9 : 1.5, ease: 'none', onUpdate: render })
        tl.call(() => onLock?.(), [], short ? 0.7 : 1.32)
        if (!short) {
          // lock: a breath of scale, a glow, the light around the outline, the sheen
          tl.fromTo(
            pair.current,
            { scale: 1, svgOrigin: `${CX} ${CY}` },
            { scale: 1.025, duration: 0.14, ease: 'power2.out', yoyo: true, repeat: 1, svgOrigin: `${CX} ${CY}` },
            1.42,
          )
          if (glow.current) {
            tl.fromTo(glow.current, { opacity: 0, attr: { r: 40 } }, { opacity: 0.32, attr: { r: 175 }, duration: 0.3, ease: 'power2.out' }, 1.4)
            tl.to(glow.current, { opacity: 0, duration: 0.7, ease: 'power2.inOut' }, 1.7)
          }
          const tr = traceRefs.current.filter(Boolean) as SVGPathElement[]
          if (tr.length) {
            tl.set(tr, { opacity: 1, strokeDashoffset: 0.18 }, 1.4)
            tl.to(tr, { strokeDashoffset: -0.82, duration: 1.15, ease: 'power2.inOut' }, 1.4)
            tl.to(tr, { opacity: 0, duration: 0.35 }, 2.25)
          }
          if (sheenStop.current) {
            tl.fromTo(
              sheenStop.current,
              { attr: { gradientTransform: 'translate(-420 0)' } },
              { attr: { gradientTransform: 'translate(420 0)' }, duration: 1.3, ease: 'power2.inOut' },
              1.45,
            )
          }
        }
        tlRef.current = tl
        return tl
      },
      setPointer: (nx, ny) => {
        state.current.nx = nx
        state.current.ny = ny
        render()
      },
      setSpread: (v) => {
        state.current.spread = v
        render()
      },
    }),
    [render],
  )

  const fill = metal ? `url(#metal-${uid})` : 'currentColor'

  return (
    <svg
      viewBox={MARK_VIEWBOX}
      className={cn('overflow-visible', className)}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      {metal && (
        <defs>
          <linearGradient id={`metal-${uid}`} gradientUnits="userSpaceOnUse" x1="40" y1="40" x2="375" y2="300">
            <stop offset="0" stopColor="#f6f5f1" />
            <stop offset="0.38" stopColor="#d9d8d4" />
            <stop offset="0.52" stopColor="#fbfaf6" />
            <stop offset="0.7" stopColor="#c9c8c4" />
            <stop offset="1" stopColor="#efeee9" />
          </linearGradient>
          <linearGradient
            ref={sheenStop}
            id={`sheen-${uid}`}
            gradientUnits="userSpaceOnUse"
            x1="120"
            y1="40"
            x2="300"
            y2="300"
            gradientTransform="translate(-420 0)"
          >
            <stop offset="0.35" stopColor="#fff" stopOpacity="0" />
            <stop offset="0.5" stopColor="#fff" stopOpacity="0.95" />
            <stop offset="0.65" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <radialGradient id={`glow-${uid}`}>
            <stop offset="0" stopColor="#e0452b" stopOpacity="0.55" />
            <stop offset="0.5" stopColor="#e0452b" stopOpacity="0.12" />
            <stop offset="1" stopColor="#e0452b" stopOpacity="0" />
          </radialGradient>
        </defs>
      )}
      {metal && <circle ref={glow} cx={CX} cy={CY} r="40" fill={`url(#glow-${uid})`} opacity="0" />}
      <g ref={pair}>
      {[0, 1].map((k) => (
        <g key={k} aria-hidden fill={fill}>
          <g ref={(el) => { ghosts.current[k * 2] = el }} style={{ opacity: 0 }}>
            <path d={BRANCH_TOP} />
          </g>
          <g ref={(el) => { ghosts.current[k * 2 + 1] = el }} style={{ opacity: 0 }}>
            <path d={BRANCH_BOTTOM} />
          </g>
        </g>
      ))}
      <g ref={gA}>
        <path d={BRANCH_TOP} fill={fill} />
        {metal && <path d={BRANCH_TOP} fill={`url(#sheen-${uid})`} />}
        {trace && (
          <path
            ref={(el) => { traceRefs.current[0] = el }}
            d={BRANCH_TOP}
            fill="none"
            stroke="#e0452b"
            strokeWidth="1.8"
            pathLength={1}
            strokeDasharray="0.18 0.82"
            strokeLinecap="round"
            opacity="0"
            style={{ filter: 'drop-shadow(0 0 3px rgb(224 69 43 / 0.9))' }}
          />
        )}
      </g>
      <g ref={gB}>
        <path d={BRANCH_BOTTOM} fill={fill} />
        {metal && <path d={BRANCH_BOTTOM} fill={`url(#sheen-${uid})`} />}
        {trace && (
          <path
            ref={(el) => { traceRefs.current[1] = el }}
            d={BRANCH_BOTTOM}
            fill="none"
            stroke="#e0452b"
            strokeWidth="1.8"
            pathLength={1}
            strokeDasharray="0.18 0.82"
            strokeLinecap="round"
            opacity="0"
            style={{ filter: 'drop-shadow(0 0 3px rgb(224 69 43 / 0.9))' }}
          />
        )}
      </g>
      </g>
    </svg>
  )
})
