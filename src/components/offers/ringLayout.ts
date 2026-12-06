/**
 * Where a card sits on the virtual ring, from its signed distance to the
 * front (in cards). Pure maths, no DOM: the carousel writes the result.
 *
 *   θ = offset · step                angle on the ring
 *   x = R·sin θ,  z = R·(cos θ − 1)  sideways and back, in true perspective
 *   rotateY = θ                      the card turns with the ring
 *   scaleX = 1 − 0.1·|sin θ|         a slight narrowing toward the sides
 *   opacity fades with distance; beyond ~2.6 cards the card is gone
 */
export type RingGeometry = { radius: number; stepDeg: number }

export type CardPose = {
  transform: string
  opacity: number
  zIndex: number
  hidden: boolean
}

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))

/** Signed distance from the front, wrapped to [−n/2, n/2). */
export function ringOffset(index: number, rotation: number, n: number) {
  return ((((index - rotation) % n) + n + n / 2) % n) - n / 2
}

export function poseFor(offset: number, g: RingGeometry): CardPose {
  const a = Math.abs(offset)
  const theta = clamp((offset * g.stepDeg * Math.PI) / 180, -Math.PI / 2, Math.PI / 2)
  const x = Math.sin(theta) * g.radius
  const z = (Math.cos(theta) - 1) * g.radius
  const sx = 1 - 0.1 * Math.abs(Math.sin(theta))
  const opacity = clamp(1 - 0.36 * a - 0.06 * a * a, 0, 1)
  return {
    // The front card gets no transform at all, so its text stays perfectly crisp.
    transform:
      a < 0.0005
        ? 'none'
        : `translate3d(${x.toFixed(2)}px,0,${z.toFixed(2)}px) rotateY(${((theta * 180) / Math.PI).toFixed(3)}deg) scaleX(${sx.toFixed(4)})`,
    opacity,
    zIndex: 100 - Math.round(a * 10),
    hidden: opacity < 0.02,
  }
}
