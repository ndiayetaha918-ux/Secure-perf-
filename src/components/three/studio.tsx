import { Environment, Lightformer } from '@react-three/drei'
import * as THREE from 'three'

/**
 * The studio every object is lit by: neutral softboxes, a white top strip,
 * a warm-white key, a cool-white rim and a ring for round highlights.
 * No coloured lights: the metal stays silver and graphite.
 */
export function Studio() {
  return (
    <Environment resolution={256} frames={1}>
      <color attach="background" args={['#131316']} />
      <Lightformer form="rect" intensity={1.3} color="#f4f3ef" position={[0, 1.1, 7]} scale={[11, 3.2, 1]} />
      <Lightformer form="rect" intensity={2.6} color="#ffffff" position={[0, 5, -1]} rotation-x={Math.PI / 2} scale={[10, 2, 1]} />
      <Lightformer form="rect" intensity={2.8} color="#fbf6ee" position={[-5, 0.4, 1.5]} rotation-y={Math.PI / 2} scale={[3, 5, 1]} />
      <Lightformer form="rect" intensity={1.9} color="#e8edf8" position={[5, 0.8, -0.5]} rotation-y={-Math.PI / 2} scale={[2.5, 6, 1]} />
      <Lightformer form="ring" intensity={2.2} color="#ffffff" position={[2, 1.5, 5]} scale={1.6} />
      <Lightformer form="rect" intensity={0.8} color="#ffffff" position={[0, -5, 1]} rotation-x={-Math.PI / 2} scale={[10, 10, 1]} />
    </Environment>
  )
}

/* Materials are shared across objects and canvases of the same context. */
export function chrome(roughness = 0.14) {
  return new THREE.MeshStandardMaterial({ color: '#ebebef', metalness: 1, roughness, envMapIntensity: 1.4 })
}

/**
 * The one place colour is allowed: a thin-film sheen that shows faint
 * rainbow tints only at grazing angles. Used on two pieces in the whole site.
 */
export function iridescentChrome(strength = 0.6) {
  return new THREE.MeshPhysicalMaterial({
    color: '#eeeef1',
    metalness: 1,
    roughness: 0.12,
    envMapIntensity: 1.45,
    iridescence: strength,
    iridescenceIOR: 1.7,
    iridescenceThicknessMinimum: 220,
    iridescenceThicknessMaximum: 640,
  })
}

/** A clear coated lens: mostly reflection, with the thin-film sheen. */
export function lensGlass() {
  return new THREE.MeshPhysicalMaterial({
    color: '#ffffff',
    metalness: 0,
    roughness: 0.03,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
    envMapIntensity: 2.6,
    clearcoat: 1,
    clearcoatRoughness: 0.02,
    iridescence: 1,
    iridescenceIOR: 1.3,
    iridescenceThicknessMinimum: 260,
    iridescenceThicknessMaximum: 720,
  })
}
