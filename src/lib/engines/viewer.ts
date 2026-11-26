import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { getEnvironment } from '@/lib/config/environments'
import { getCharacter } from '@/lib/config/characters'
import { buildCharacter, type CharacterRig } from './character-factory'
import { buildEnvironment, addLights } from './environment-builder'
import { createRenderer, isLowEndDevice, sceneForEnvironment, fitRenderer } from './three-setup'

/**
 * Reusable 3D character viewer. Loads the character (procedural or GLB),
 * applies extracted colors, plays animations and renders a small
 * environment backdrop. Used by the 3D viewer page.
 */
export class CharacterViewer {
  private renderer: THREE.WebGLRenderer
  private scene: THREE.Scene
  private camera: THREE.PerspectiveCamera
  private controls: OrbitControls
  private rig: CharacterRig | null = null
  private pendingColors: Record<string, string> = {}
  private envGroup: THREE.Group | null = null
  private clock = new THREE.Clock()
  private running = true
  private container: HTMLElement
  private onLoaded?: () => void

  constructor(
    container: HTMLElement,
    characterId: string,
    colors: Record<string, string>,
    opts: { autoRotate?: boolean; onLoaded?: () => void } = {}
  ) {
    this.container = container
    this.onLoaded = opts.onLoaded
    const highQuality = !isLowEndDevice()
    const canvas = document.createElement('canvas')
    canvas.style.width = '100%'
    canvas.style.height = '100%'
    canvas.style.display = 'block'
    container.appendChild(canvas)

    const config = getCharacter(characterId)
    const env = getEnvironment(config?.environmentId ?? 'sunny-garden')!
    this.renderer = createRenderer(canvas, highQuality)
    this.scene = sceneForEnvironment(env)
    this.camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100)
    this.camera.position.set(0, 2.6, 6.2)
    this.controls = new OrbitControls(this.camera, canvas)
    this.controls.enableDamping = true
    this.controls.minDistance = 2.5
    this.controls.maxDistance = 12
    this.controls.maxPolarAngle = Math.PI * 0.52
    this.controls.target.set(0, 1.4, 0)
    this.controls.autoRotate = opts.autoRotate ?? false
    this.controls.autoRotateSpeed = 1.6

    addLights(this.scene, env, highQuality)
    const built = buildEnvironment(env)
    this.envGroup = built.group
    this.scene.add(built.group)

    fitRenderer(this.renderer, this.camera, container)

    this.pendingColors = { ...colors }
    if (config) {
      buildCharacter(config, colors).then((rig) => {
        this.rig = rig
        this.scene.add(rig.group)
        this.onLoaded?.()
      })
    }

    const resize = () => fitRenderer(this.renderer, this.camera, container)
    window.addEventListener('resize', resize)
    this.cleanupResize = () => window.removeEventListener('resize', resize)

    this.loop = this.loop.bind(this)
    this.renderer.setAnimationLoop(this.loop)
  }

  private cleanupResize: () => void = () => {}

  private loop() {
    if (!this.running) return
    const dt = this.clock.getDelta()
    const elapsed = this.clock.elapsedTime
    this.rig?.update(dt, elapsed)
    this.controls.update()
    this.renderer.render(this.scene, this.camera)
  }

  playAnimation(id: string) {
    this.rig?.setAnimation(id as Parameters<CharacterRig['setAnimation']>[0])
  }

  resetView() {
    this.camera.position.set(0, 2.6, 6.2)
    this.controls.target.set(0, 1.4, 0)
    this.controls.update()
  }

  setAutoRotate(v: boolean) {
    this.controls.autoRotate = v
  }

  applyColors(colors: Record<string, string>) {
    this.pendingColors = { ...this.pendingColors, ...colors }
    this.rig?.applyColors(this.pendingColors)
  }

  dispose() {
    this.running = false
    this.renderer.setAnimationLoop(null)
    this.cleanupResize()
    this.controls.dispose()
    this.rig?.dispose()
    this.envGroup?.traverse((o) => {
      const m = o as THREE.Mesh
      if (m.isMesh) {
        m.geometry.dispose()
        ;(m.material as THREE.Material).dispose()
      }
    })
    this.renderer.dispose()
    this.renderer.domElement.remove()
  }
}
