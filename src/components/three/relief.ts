import * as THREE from 'three'

/*
 * The house way of making a flat sign into an object, after the extruded logo mark:
 * the outline is a rim that stands proud with a deep rounded bevel, and the inside
 * is a lower plate on which the details sit in relief. Every shape here is drawn
 * by a function of an inset, so the rim and the plate follow the same contour.
 */
export type Outline = (inset: number) => THREE.Shape

export type Relief = {
  rim: THREE.ExtrudeGeometry
  plate: THREE.ExtrudeGeometry
  /** z of the plate's top surface, where details are laid. */
  plateTop: number
  /** z of the rim's top. */
  rimTop: number
}

export function relief(
  outline: Outline,
  { rim = 0.12, depth = 0.24, plateDepth = 0.1, bevel = 0.05, curve = 28 } = {},
): Relief {
  const ring = outline(0)
  ring.holes.push(outline(rim))
  const rimGeo = new THREE.ExtrudeGeometry(ring, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 7,
    curveSegments: curve,
  })
  // the plate runs under the rim, so no gap can show between them
  const plateGeo = new THREE.ExtrudeGeometry(outline(rim * 0.45), {
    depth: plateDepth,
    bevelEnabled: true,
    bevelThickness: bevel * 0.4,
    bevelSize: bevel * 0.2,
    bevelSegments: 3,
    curveSegments: curve,
  })
  rimGeo.computeVertexNormals()
  plateGeo.computeVertexNormals()
  return { rim: rimGeo, plate: plateGeo, plateTop: plateDepth + bevel * 0.4, rimTop: depth + bevel }
}

/** A small solid in relief (a dot, a line of text, a ring), with a round bevel. */
export function boss(shape: THREE.Shape, height = 0.05, bevel = 0.025, curve = 20) {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel * 0.8,
    bevelSegments: 5,
    curveSegments: curve,
  })
  g.computeVertexNormals()
  return g
}

/* ── outlines ── */

export function circle(r: number) {
  const s = new THREE.Shape()
  s.absarc(0, 0, r, 0, Math.PI * 2, false)
  return s
}

export function annulus(outer: number, inner: number) {
  const s = circle(outer)
  s.holes.push(circle(inner))
  return s
}

export function roundRect(w: number, h: number, r: number) {
  const W = w / 2
  const H = h / 2
  const R = Math.min(r, W, H)
  const s = new THREE.Shape()
  s.moveTo(-W + R, -H)
  s.lineTo(W - R, -H)
  s.quadraticCurveTo(W, -H, W, -H + R)
  s.lineTo(W, H - R)
  s.quadraticCurveTo(W, H, W - R, H)
  s.lineTo(-W + R, H)
  s.quadraticCurveTo(-W, H, -W, H - R)
  s.lineTo(-W, -H + R)
  s.quadraticCurveTo(-W, -H, -W + R, -H)
  return s
}

/**
 * A speech bubble: a rounded box with a tail on its lower edge.
 * `side` puts the tail at the lower left (-1) or lower right (1); the right one
 * is the left one mirrored (ExtrudeGeometry fixes the winding).
 */
export function bubble(w: number, h: number, r: number, side: 1 | -1 = -1): Outline {
  return (e) => {
    const m = side === -1 ? 1 : -1 // mirror every x for a tail on the right
    const W = w / 2 - e
    const H = h / 2 - e
    const R = Math.max(0.05, r - e)
    const b0 = -w * 0.25 + e * 1.1 // tail base, outer end
    const b1 = -w * 0.03 - e * 1.1 // tail base, inner end
    const tx = -w * 0.33 + e * 0.9 // tip
    const ty = -h / 2 - h * 0.3 + e * 2
    const s = new THREE.Shape()
    s.moveTo(m * (-W + R), -H)
    s.lineTo(m * b0, -H)
    s.quadraticCurveTo(m * (b0 - w * 0.01), -H - h * 0.14, m * tx, ty)
    s.quadraticCurveTo(m * (b1 - w * 0.08), -H - h * 0.06, m * b1, -H)
    s.lineTo(m * (W - R), -H)
    s.quadraticCurveTo(m * W, -H, m * W, -H + R)
    s.lineTo(m * W, H - R)
    s.quadraticCurveTo(m * W, H, m * (W - R), H)
    s.lineTo(m * (-W + R), H)
    s.quadraticCurveTo(m * -W, H, m * -W, H - R)
    s.lineTo(m * -W, -H + R)
    s.quadraticCurveTo(m * -W, -H, m * (-W + R), -H)
    return s
  }
}

/** An almond: the outline of an eye, with softened corners. */
export function almond(w: number, h: number): Outline {
  return (e) => {
    const W = w / 2 - e * 1.7
    const H = h / 2 - e
    const c = Math.min(0.06, W * 0.05) // corner softening
    const s = new THREE.Shape()
    s.moveTo(-W, 0)
    s.quadraticCurveTo(-W - c * 0.2, c * 0.6, -W + c, c * 1.1)
    s.bezierCurveTo(-W * 0.5, H * 1.32, W * 0.5, H * 1.32, W - c, c * 1.1)
    s.quadraticCurveTo(W + c * 0.2, c * 0.6, W, 0)
    s.quadraticCurveTo(W + c * 0.2, -c * 0.6, W - c, -c * 1.1)
    s.bezierCurveTo(W * 0.5, -H * 1.32, -W * 0.5, -H * 1.32, -W + c, -c * 1.1)
    s.quadraticCurveTo(-W - c * 0.2, -c * 0.6, -W, 0)
    return s
  }
}

/* ── timing ── */

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x))
/** Progress of a step that starts at `start` and lasts `len` seconds. */
export const span = (t: number, start: number, len: number) => clamp01((t - start) / len)
export const easeOutCubic = (x: number) => 1 - (1 - x) ** 3
export const easeInOutCubic = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2)
export const easeOutBack = (x: number, s = 1.6) => 1 + (s + 1) * (x - 1) ** 3 + s * (x - 1) ** 2
/** A damped spring settling from 1 to 0 over time `x` (seconds since the kick). */
export const ring = (x: number, freq = 14, decay = 5) => (x < 0 ? 0 : Math.exp(-decay * x) * Math.sin(freq * x))
