import { useCallback, useEffect, useRef, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent } from 'react'
import { animate, useMotionValue, type AnimationPlaybackControls } from 'motion/react'

/**
 * The carousel's single source of truth: one rotation value, in cards.
 * Arrows, drag, keyboard, clicks on a side card and autoplay all move it,
 * always the same way: a quick impulse that decays exponentially and stops
 * exactly on a card (an inertia curve whose end is snapped to a whole card).
 */
const TIME_CONSTANT = 270 // ms: how long the glide lasts
const FLING_POWER = 0.32 // how far a flick carries, in cards per (card/s)
const MAX_FLING = 9 // cards per second

const mod = (a: number, n: number) => ((a % n) + n) % n

export function useRing({ count, reduced }: { count: number; reduced: boolean }) {
  const rotation = useMotionValue(0)
  const target = useRef(0)
  const anim = useRef<AnimationPlaybackControls | null>(null)
  const lastInteraction = useRef(0)

  const glideTo = useCallback(
    (to: number, velocity = 0) => {
      target.current = to
      anim.current?.stop()
      if (reduced) {
        rotation.set(to)
        return
      }
      const from = rotation.get()
      if (Math.abs(to - from) < 1e-4) return
      // An exponential glide over distance d starts at d / τ.
      const v = velocity !== 0 ? velocity : (to - from) / (TIME_CONSTANT / 1000)
      // Two keyframes: Motion treats a lone keyframe equal to the current value
      // as "nothing to animate", even for inertia (which starts from the first one).
      anim.current = animate(rotation, [from, to], {
        type: 'inertia',
        velocity: v,
        power: FLING_POWER,
        timeConstant: TIME_CONSTANT,
        modifyTarget: () => to,
        restDelta: 0.0006,
      })
    },
    [rotation, reduced],
  )

  const touch = () => {
    lastInteraction.current = performance.now()
  }

  /** One card forward or back; repeated presses add up. */
  const step = useCallback(
    (dir: 1 | -1, fromUser = true) => {
      if (fromUser) touch()
      glideTo(target.current + dir)
    },
    [glideTo],
  )

  /** Shortest way round to card i. */
  const goTo = useCallback(
    (i: number) => {
      touch()
      const base = mod(Math.round(target.current), count)
      let delta = i - base
      if (delta > count / 2) delta -= count
      if (delta < -count / 2) delta += count
      glideTo(Math.round(target.current) + delta)
    },
    [count, glideTo],
  )

  /* ── drag: the ring follows the pointer, then carries on with its own momentum ── */
  const drag = useRef<{ id: number; x: number; y: number; from: number; px: number; moved: boolean; axis: 'x' | 'y' | null } | null>(null)
  const suppressClick = useRef(false)

  const onPointerDown = (e: ReactPointerEvent<HTMLElement>, pxPerCard: number) => {
    if (e.button !== 0) return
    anim.current?.stop()
    touch()
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, from: rotation.get(), px: pxPerCard, moved: false, axis: null }
    suppressClick.current = false
  }

  const onPointerMove = (e: ReactPointerEvent<HTMLElement>) => {
    const g = drag.current
    if (!g || g.id !== e.pointerId) return
    const dx = e.clientX - g.x
    const dy = e.clientY - g.y
    if (!g.axis && Math.hypot(dx, dy) > 6) {
      g.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'
      if (g.axis === 'x') e.currentTarget.setPointerCapture(e.pointerId)
    }
    if (g.axis !== 'x') return
    g.moved = true
    touch()
    rotation.set(g.from - dx / g.px)
  }

  const release = (e: ReactPointerEvent<HTMLElement>) => {
    const g = drag.current
    if (!g || g.id !== e.pointerId) return
    drag.current = null
    if (!g.moved) {
      // a tap or a vertical scroll: settle where we are
      if (Math.abs(rotation.get() - Math.round(rotation.get())) > 0.001) glideTo(Math.round(rotation.get()))
      return
    }
    suppressClick.current = true
    const v = Math.max(-MAX_FLING, Math.min(MAX_FLING, rotation.getVelocity()))
    const landing = Math.round(rotation.get() + v * FLING_POWER)
    glideTo(landing, v)
  }

  /** Clicks that end a drag are not clicks. */
  const onClickCapture = (e: ReactMouseEvent) => {
    if (suppressClick.current) {
      e.preventDefault()
      e.stopPropagation()
      suppressClick.current = false
    }
  }

  useEffect(() => () => anim.current?.stop(), [])

  return {
    rotation,
    step,
    goTo,
    isDragging: () => drag.current?.moved ?? false,
    idleFor: () => performance.now() - lastInteraction.current,
    bind: {
      onPointerDown,
      onPointerMove,
      onPointerUp: release,
      onPointerCancel: release,
      onClickCapture,
    },
  }
}
