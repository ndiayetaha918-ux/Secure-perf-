import { Environment, Lightformer } from '@react-three/drei'
import * as THREE from 'three'

/**
 * The studio every object is lit by: a white key, a white top strip and a ring for
 * round highlights, and around them thin aurora strips (coral, amber, mint, blue,
 * violet, pink) that the chrome picks up as bands of colour. The environment is
 * rendered once, so the colour costs nothing per frame.
 */
export function Studio() {
  return (
    <Environment resolution={256} frames={1}>
      <color attach="background" args={['#131316']} />
      <Lightformer form="rect" intensity={1.2} color="#f4f3ef" position={[0, 1.1, 7]} scale={[11, 3.2, 1]} />
      <Lightformer form="rect" intensity={2.2} color="#ffffff" position={[0, 5, -1]} rotation-x={Math.PI / 2} scale={[10, 2, 1]} />
      <Lightformer form="ring" intensity={2.2} color="#ffffff" position={[2, 1.5, 5]} scale={1.6} />
      {/* aurora */}
      <Lightformer form="rect" intensity={3.2} color="#ff7a59" position={[-5, 0.6, 1.5]} rotation-y={Math.PI / 2} scale={[2.2, 5, 1]} />
      <Lightformer form="rect" intensity={2.2} color="#ffc56b" position={[-4.2, -2.2, 3]} rotation-y={Math.PI / 2.6} scale={[3, 1.2, 1]} />
      <Lightformer form="rect" intensity={1.9} color="#6fe0b2" position={[-2.5, -4, -2]} rotation-x={-Math.PI / 2.5} scale={[4, 1.5, 1]} />
      <Lightformer form="rect" intensity={2.4} color="#5fb4ff" position={[5, 0.8, -0.5]} rotation-y={-Math.PI / 2} scale={[2.2, 6, 1]} />
      <Lightformer form="rect" intensity={2.2} color="#9b86ff" position={[4, -1.8, -3]} rotation-y={-Math.PI / 2.4} scale={[3, 1.4, 1]} />
      <Lightformer form="rect" intensity={1.6} color="#ff7fc4" position={[2.5, 4.2, 2]} rotation-x={Math.PI / 2.5} scale={[3, 1, 1]} />
      <Lightformer form="rect" intensity={1.3} color="#ff7a59" position={[-3.5, -1.6, 5]} scale={[3, 1.1, 1]} />
      <Lightformer form="rect" intensity={1.2} color="#5fb4ff" position={[3.5, -1.3, 5]} scale={[3, 1.1, 1]} />
      <Lightformer form="rect" intensity={0.7} color="#ffffff" position={[0, -5, 1]} rotation-x={-Math.PI / 2} scale={[10, 10, 1]} />
    </Environment>
  )
}

/* Materials are shared across objects and canvases of the same context. */
export function chrome(roughness = 0.14) {
  return new THREE.MeshStandardMaterial({ color: '#ebebef', metalness: 1, roughness, envMapIntensity: 1.4 })
}

/**
 * A thin-film sheen that adds rainbow tints at grazing angles, on top of the
 * aurora the studio already reflects. Used on two pieces in the whole site.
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
