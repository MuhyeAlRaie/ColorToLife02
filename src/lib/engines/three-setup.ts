import * as THREE from 'three'

/**
 * Renderer/quality helpers. Adaptive quality: low-end devices (small memory
 * or few cores) get pixelRatio 1 and no shadows; capable devices get up to
 * devicePixelRatio (capped at 2) with shadow support.
 */
export function isLowEndDevice(): boolean {
  if (typeof navigator === 'undefined') return false
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory
  const cores = navigator.hardwareConcurrency || 4
  return (mem !== undefined && mem <= 4) || cores <= 4
}

export function createRenderer(canvas: HTMLCanvasElement, highQuality: boolean): THREE.WebGLRenderer {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: highQuality,
    alpha: true,
    powerPreference: 'high-performance',
  })
  const dpr = typeof window !== 'undefined' ? window.devicePixelRatio : 1
  renderer.setPixelRatio(highQuality ? Math.min(dpr, 2) : 1)
  renderer.shadowMap.enabled = highQuality
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  return renderer
}

export function sceneForEnvironment(env: {
  skyColor: string
  fogColor: string
  fogDensity: number
}): THREE.Scene {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(env.skyColor)
  scene.fog = new THREE.FogExp2(new THREE.Color(env.fogColor), env.fogDensity)
  return scene
}

/** Resize a renderer+camera pair to its canvas parent size. */
export function fitRenderer(
  renderer: THREE.WebGLRenderer,
  camera: THREE.PerspectiveCamera,
  container: HTMLElement
) {
  const w = container.clientWidth || 1
  const h = container.clientHeight || 1
  renderer.setSize(w, h, false)
  camera.aspect = w / h
  camera.updateProjectionMatrix()
}
