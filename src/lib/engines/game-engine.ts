import * as THREE from 'three'
import { getEnvironment } from '@/lib/config/environments'
import { getGame } from '@/lib/config/games'
import { getCharacter } from '@/lib/config/characters'
import { buildCharacter, type CharacterRig } from './character-factory'
import { buildEnvironment, addLights } from './environment-builder'
import { createRenderer, isLowEndDevice, sceneForEnvironment, fitRenderer } from './three-setup'
import { playSfx } from './audio'

/**
 * My Character Adventure - a real 3D collect-and-run game.
 *
 * The child controls the exact character they colored. Gameplay: move, jump,
 * collect every star, pass checkpoints (respawn points), avoid rocks and
 * reach the portal. Works with keyboard (desktop) and a virtual joystick
 * (mobile). Character colors are preserved throughout gameplay.
 */

export type GameState = 'intro' | 'playing' | 'paused' | 'complete'

export interface GameHudState {
  starsCollected: number
  starsTotal: number
  checkpoints: number
  checkpointsTotal: number
  state: GameState
  portalOpen: boolean
}

export interface GameCallbacks {
  onHud: (state: GameHudState) => void
  onComplete: () => void
  onToast: (msg: 'checkpoint' | 'portalOpen' | 'rock') => void
}

export class AdventureGame {
  private renderer: THREE.WebGLRenderer
  private scene: THREE.Scene
  private camera: THREE.PerspectiveCamera
  private rig: CharacterRig | null = null
  private clock = new THREE.Clock()
  private container: HTMLElement
  private callbacks: GameCallbacks

  private velocity = new THREE.Vector3()
  private grounded = true
  private facing = 0
  private cameraYaw = 0
  private state: GameState = 'intro'
  private respawnPoint = new THREE.Vector3(0, 0, 0)

  private stars: { mesh: THREE.Mesh; collected: boolean }[] = []
  private checkpoints: { pos: THREE.Vector3; done: boolean; flag: THREE.Mesh }[] = []
  private rocks: THREE.Vector3[] = []
  private portal: THREE.Mesh | null = null
  private portalOpen = false
  private totalStars = 10
  private checkpointsTotal = 3
  private groundRadius = 60
  private envGroup: THREE.Group | null = null

  // input
  private keys = new Set<string>()
  private joy = { x: 0, y: 0 }
  private jumpQueued = false
  private disposers: (() => void)[] = []

  constructor(
    container: HTMLElement,
    characterId: string | 'any',
    colors: Record<string, string>,
    callbacks: GameCallbacks,
    gameConfigId: string = 'my-character-adventure'
  ) {
    this.container = container
    this.callbacks = callbacks

    const gameCfg = getGame(gameConfigId)
    const envId = gameCfg?.environmentId ?? 'meadow-adventure'
    const env = getEnvironment(envId) ?? getEnvironment('meadow-adventure')!
    const highQuality = !isLowEndDevice()

    const canvas = document.createElement('canvas')
    canvas.style.width = '100%'
    canvas.style.height = '100%'
    canvas.style.display = 'block'
    container.appendChild(canvas)

    this.renderer = createRenderer(canvas, highQuality)
    this.scene = sceneForEnvironment(env)
    this.camera = new THREE.PerspectiveCamera(55, 1, 0.1, 200)
    this.camera.position.set(0, 6, 10)

    addLights(this.scene, env, highQuality)
    const built = buildEnvironment(env)
    this.envGroup = built.group
    this.scene.add(built.group)
    this.groundRadius = Math.min(env.groundRadius - 8, 62)

    this.totalStars = gameCfg?.collectibles ?? 10
    this.checkpointsTotal = gameCfg?.checkpoints ?? 3

    const resolvedCharacterId =
      characterId === 'any' ? this.defaultCharacterId() : characterId
    const config = getCharacter(resolvedCharacterId)
    buildCharacter(config!, colors).then((rig) => {
      this.rig = rig
      this.scene.add(rig.group)
    })

    this.buildWorld()

    // input listeners
    const onKeyDown = (e: KeyboardEvent) => {
      this.keys.add(e.code)
      if (e.code === 'Space') {
        e.preventDefault()
        this.jumpQueued = true
      }
    }
    const onKeyUp = (e: KeyboardEvent) => this.keys.delete(e.code)
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    this.disposers.push(() => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
    })

    const resize = () => fitRenderer(this.renderer, this.camera, container)
    window.addEventListener('resize', resize)
    this.disposers.push(() => window.removeEventListener('resize', resize))
    resize()

    this.loop = this.loop.bind(this)
    this.renderer.setAnimationLoop(this.loop)
    this.emitHud()
  }

  private defaultCharacterId(): string {
    return 'dinosaur-main'
  }

  private buildWorld() {
    const R = this.groundRadius
    // stars
    for (let i = 0; i < this.totalStars; i++) {
      const a = (i / this.totalStars) * Math.PI * 2 + 0.4
      const r = 8 + (i / this.totalStars) * 32
      const s = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.5, 0),
        new THREE.MeshStandardMaterial({
          color: '#FFD54F',
          emissive: '#FFB300',
          emissiveIntensity: 0.45,
          roughness: 0.3,
        })
      )
      s.position.set(Math.sin(a) * r, 1.0, Math.cos(a) * r)
      s.name = `star-${i}`
      this.scene.add(s)
      this.stars.push({ mesh: s, collected: false })
    }
    // checkpoints (flags)
    for (let i = 0; i < this.checkpointsTotal; i++) {
      const a = (i / this.checkpointsTotal) * Math.PI * 2 + 1.1
      const r = 14 + i * 14
      const pos = new THREE.Vector3(Math.sin(a) * r, 0, Math.cos(a) * r)
      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.07, 0.07, 2.4, 8),
        new THREE.MeshStandardMaterial({ color: '#8D6E63' })
      )
      pole.position.set(pos.x, 1.2, pos.z)
      const flag = new THREE.Mesh(
        new THREE.ConeGeometry(0.42, 0.9, 4),
        new THREE.MeshStandardMaterial({ color: '#B0BEC5', roughness: 0.7 })
      )
      flag.rotation.z = -Math.PI / 2
      flag.position.set(pos.x + 0.5, 2.0, pos.z)
      this.scene.add(pole, flag)
      this.checkpoints.push({ pos, done: false, flag })
    }
    // rocks (obstacles)
    const rockCount = 12
    for (let i = 0; i < rockCount; i++) {
      const a = Math.random() * Math.PI * 2
      const r = 6 + Math.random() * (R - 10)
      const pos = new THREE.Vector3(Math.sin(a) * r, 0.55, Math.cos(a) * r)
      const rock = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.9, 0),
        new THREE.MeshStandardMaterial({ color: '#90A4AE', roughness: 1 })
      )
      rock.position.copy(pos)
      rock.rotation.set(Math.random(), Math.random(), Math.random())
      this.scene.add(rock)
      this.rocks.push(pos.clone())
    }
    // portal at far edge
    const portal = new THREE.Mesh(
      new THREE.TorusGeometry(1.6, 0.22, 10, 32),
      new THREE.MeshStandardMaterial({
        color: '#B0BEC5',
        emissive: '#607D8B',
        emissiveIntensity: 0.25,
        roughness: 0.4,
      })
    )
    portal.position.set(0, 1.8, -R + 6)
    this.scene.add(portal)
    this.portal = portal
  }

  // ------------------------------ public controls
  setJoystick(x: number, y: number) {
    this.joy.x = x
    this.joy.y = y
  }

  queueJump() {
    this.jumpQueued = true
  }

  start() {
    this.state = 'playing'
    this.clock.getDelta()
    this.emitHud()
  }

  pause() {
    if (this.state === 'playing') {
      this.state = 'paused'
      this.emitHud()
    }
  }

  resume() {
    if (this.state === 'paused') {
      this.state = 'playing'
      this.clock.getDelta()
      this.emitHud()
    }
  }

  restart() {
    for (const s of this.stars) {
      s.collected = false
      s.mesh.visible = true
    }
    for (const c of this.checkpoints) {
      c.done = false
      ;(c.flag.material as THREE.MeshStandardMaterial).color.set('#B0BEC5')
    }
    this.portalOpen = false
    ;(this.portal!.material as THREE.MeshStandardMaterial).color.set('#B0BEC5')
    ;(this.portal!.material as THREE.MeshStandardMaterial).emissive.set('#607D8B')
    this.respawnPoint.set(0, 0, 0)
    if (this.rig) {
      this.rig.group.position.set(0, 0, 0)
      this.velocity.set(0, 0, 0)
    }
    this.state = 'playing'
    this.clock.getDelta()
    this.emitHud()
  }

  dispose() {
    this.renderer.setAnimationLoop(null)
    this.disposers.forEach((d) => d())
    this.rig?.dispose()
    this.envGroup?.traverse((o) => {
      const m = o as THREE.Mesh
      if (m.isMesh) {
        m.geometry.dispose()
        ;(m.material as THREE.Material).dispose()
      }
    })
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh
      if (m.isMesh) {
        m.geometry.dispose()
        ;(m.material as THREE.Material).dispose()
      }
    })
    this.renderer.dispose()
    this.renderer.domElement.remove()
  }

  // ------------------------------ internals
  private emitHud() {
    this.callbacks.onHud({
      starsCollected: this.stars.filter((s) => s.collected).length,
      starsTotal: this.totalStars,
      checkpoints: this.checkpoints.filter((c) => c.done).length,
      checkpointsTotal: this.checkpointsTotal,
      state: this.state,
      portalOpen: this.portalOpen,
    })
  }

  private inputVector(): { x: number; z: number; mag: number } {
    let ix = this.joy.x
    let iz = this.joy.y
    if (this.keys.has('ArrowLeft') || this.keys.has('KeyA')) ix -= 1
    if (this.keys.has('ArrowRight') || this.keys.has('KeyD')) ix += 1
    if (this.keys.has('ArrowUp') || this.keys.has('KeyW')) iz += 1
    if (this.keys.has('ArrowDown') || this.keys.has('KeyS')) iz -= 1
    const mag = Math.min(1, Math.hypot(ix, iz))
    if (mag > 0.01) {
      const inv = 1 / Math.hypot(ix, iz)
      ix *= inv
      iz *= inv
    }
    // camera-relative movement
    const sin = Math.sin(this.cameraYaw)
    const cos = Math.cos(this.cameraYaw)
    const forward = { x: sin, z: cos }
    const right = { x: cos, z: -sin }
    return {
      x: forward.x * iz + right.x * ix,
      z: forward.z * iz + right.z * ix,
      mag,
    }
  }

  private loop() {
    const dt = Math.min(this.clock.getDelta(), 0.05)
    const elapsed = this.clock.elapsedTime
    const rig = this.rig

    // spin stars & portal
    for (const s of this.stars) {
      if (!s.collected) {
        s.mesh.rotation.y += dt * 2.4
        s.mesh.position.y = 1.0 + Math.sin(elapsed * 2 + s.mesh.position.x) * 0.15
      }
    }
    if (this.portal) {
      this.portal.rotation.y += dt * (this.portalOpen ? 2.2 : 0.5)
    }

    if (rig && this.state === 'playing') {
      const input = this.inputVector()
      const speed = 6.2 * input.mag
      const jumpPressed = this.jumpQueued
      this.jumpQueued = false

      if (input.mag > 0.01) {
        this.velocity.x = input.x * speed
        this.velocity.z = input.z * speed
        const targetFacing = Math.atan2(input.x, input.z)
        let delta = targetFacing - this.facing
        while (delta > Math.PI) delta -= Math.PI * 2
        while (delta < -Math.PI) delta += Math.PI * 2
        this.facing += delta * Math.min(1, dt * 12)
      } else {
        this.velocity.x *= Math.max(0, 1 - dt * 10)
        this.velocity.z *= Math.max(0, 1 - dt * 10)
      }

      if (jumpPressed && this.grounded) {
        this.velocity.y = 8.2
        this.grounded = false
        playSfx('jump')
      }
      this.velocity.y -= 19 * dt

      const pos = rig.group.position
      pos.x += this.velocity.x * dt
      pos.z += this.velocity.z * dt
      pos.y += this.velocity.y * dt

      if (pos.y <= 0) {
        pos.y = 0
        this.velocity.y = 0
        this.grounded = true
      }

      // arena bounds
      const distFromCenter = Math.hypot(pos.x, pos.z)
      if (distFromCenter > this.groundRadius) {
        const k = this.groundRadius / distFromCenter
        pos.x *= k
        pos.z *= k
      }

      // rock collisions -> respawn at checkpoint
      for (const rpos of this.rocks) {
        if (Math.hypot(pos.x - rpos.x, pos.z - rpos.z) < 1.25 && pos.y < 1.0) {
          playSfx('error')
          this.callbacks.onToast('rock')
          pos.copy(this.respawnPoint)
          this.velocity.set(0, 0, 0)
          break
        }
      }

      // stars
      for (const s of this.stars) {
        if (!s.collected && Math.hypot(pos.x - s.mesh.position.x, pos.z - s.mesh.position.z) < 1.5) {
          s.collected = true
          s.mesh.visible = false
          playSfx('collect')
          this.emitHud()
          if (this.stars.every((st) => st.collected) && !this.portalOpen) {
            this.portalOpen = true
            const mat = this.portal!.material as THREE.MeshStandardMaterial
            mat.color.set('#FFD54F')
            mat.emissive.set('#FFB300')
            mat.emissiveIntensity = 0.8
            playSfx('checkpoint')
            this.callbacks.onToast('portalOpen')
          }
        }
      }

      // checkpoints
      for (const c of this.checkpoints) {
        if (!c.done && Math.hypot(pos.x - c.pos.x, pos.z - c.pos.z) < 2.2) {
          c.done = true
          ;(c.flag.material as THREE.MeshStandardMaterial).color.set('#66BB6A')
          this.respawnPoint.copy(c.pos)
          playSfx('checkpoint')
          this.callbacks.onToast('checkpoint')
          this.emitHud()
        }
      }

      // portal
      if (
        this.portalOpen &&
        Math.hypot(pos.x - this.portal!.position.x, pos.z - this.portal!.position.z) < 2.4
      ) {
        this.state = 'complete'
        playSfx('win')
        this.emitHud()
        this.callbacks.onComplete()
      }

      // animate character
      const moving = input.mag * 6.2
      rig.group.rotation.y = this.facing
      rig.update(dt, elapsed, moving, !this.grounded)

      // camera follow
      const camTargetYaw = this.facing
      let dyaw = camTargetYaw - this.cameraYaw
      while (dyaw > Math.PI) dyaw -= Math.PI * 2
      while (dyaw < -Math.PI) dyaw += Math.PI * 2
      this.cameraYaw += dyaw * Math.min(1, dt * 1.6)
      const desired = new THREE.Vector3(
        pos.x - Math.sin(this.cameraYaw) * 8,
        pos.y + 4.6,
        pos.z - Math.cos(this.cameraYaw) * 8
      )
      this.camera.position.lerp(desired, Math.min(1, dt * 3.5))
      this.camera.lookAt(pos.x, pos.y + 1.8, pos.z)
    } else if (rig) {
      rig.update(dt, elapsed, 0, false)
    }

    this.renderer.render(this.scene, this.camera)
  }
}
