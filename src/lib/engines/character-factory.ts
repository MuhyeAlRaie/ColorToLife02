import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import type { CharacterConfig, ProceduralAnimationId } from '@/lib/config/types'

/**
 * Character engine.
 *
 * - Procedural characters are built from code with independently colorable
 *   meshes named Character_* (userData.region holds the worksheet region id).
 * - GLB characters are loaded from /assets/characters/...; their meshes must
 *   use the same Character_* names. Clips named Idle/Walk/Run/Jump/Wave/
 *   Dance/Celebrate are picked up automatically when present.
 */

export interface RigParts {
  body?: THREE.Object3D
  head?: THREE.Object3D
  tail?: THREE.Object3D
  legs: THREE.Object3D[]
  wings: THREE.Object3D[]
  ears: THREE.Object3D[]
  flames: THREE.Object3D[]
  window?: THREE.Object3D
  accessories: THREE.Object3D[]
}

export interface CharacterRig {
  group: THREE.Group
  config: CharacterConfig
  parts: RigParts
  setAnimation: (id: ProceduralAnimationId) => void
  /** dt in seconds, elapsed in seconds */
  update: (dt: number, elapsed: number, moving?: number, airborne?: boolean) => void
  applyColors: (colors: Record<string, string>) => void
  dispose: () => void
}

/** Internal per-frame update with the resolved animation state. */
export type RigUpdate = (
  dt: number,
  elapsed: number,
  anim: ProceduralAnimationId,
  animTime: number,
  moving: number,
  airborne: boolean
) => void

const ANIM_DURATION: Record<ProceduralAnimationId, number> = {
  idle: Infinity,
  walk: Infinity,
  run: Infinity,
  jump: 0.9,
  wave: 1.6,
  dance: Infinity,
  celebrate: 2.2,
}

function mat(color: string): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0.05 })
}

function mesh(
  geo: THREE.BufferGeometry,
  color: string,
  name: string,
  region?: string
): THREE.Mesh {
  const m = new THREE.Mesh(geo, mat(color))
  m.name = name
  if (region) m.userData.region = region
  m.castShadow = false
  m.receiveShadow = false
  return m
}

function addShadowBlob(group: THREE.Group, radius = 0.9) {
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(radius, 24),
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.16 })
  )
  shadow.rotation.x = -Math.PI / 2
  shadow.position.y = 0.02
  shadow.name = 'Character_Shadow'
  group.add(shadow)
}

function addEyes(headZ: number, headY: number, spread = 0.28, group?: THREE.Group) {
  const eyeGeo = new THREE.SphereGeometry(0.075, 10, 8)
  const eyeMat = new THREE.MeshStandardMaterial({ color: '#222222', roughness: 0.4 })
  for (const sx of [-1, 1]) {
    const eye = new THREE.Mesh(eyeGeo, eyeMat)
    eye.position.set(sx * spread, headY, headZ)
    eye.name = 'Character_Eye'
    group!.add(eye)
  }
}

// ------------------------------------------------------------- builders
function buildDinosaur(colors: Record<string, string>): { group: THREE.Group; parts: RigParts } {
  const c = (region: string, fallback: string) => colors[region] ?? fallback
  const group = new THREE.Group()
  const parts: RigParts = { legs: [], wings: [], ears: [], flames: [], accessories: [] }

  const body = mesh(new THREE.SphereGeometry(1, 22, 16), c('body', '#8BC34A'), 'Character_Body', 'body')
  body.scale.set(0.95, 0.85, 1.3)
  body.position.y = 1.05
  group.add(body)

  const belly = mesh(new THREE.SphereGeometry(1, 18, 14), c('belly', '#FFF3E0'), 'Character_Belly', 'belly')
  belly.scale.set(0.68, 0.5, 0.9)
  belly.position.set(0, 0.9, 0.5)
  group.add(belly)

  const head = mesh(new THREE.SphereGeometry(0.62, 20, 16), c('head', '#9CCC65'), 'Character_Head', 'head')
  head.position.set(0, 1.85, 0.9)
  group.add(head)
  addEyes(1.42, 1.95, 0.26, group)

  for (const sx of [-1, 1]) {
    const leg = mesh(new THREE.CylinderGeometry(0.17, 0.22, 0.72, 10), c('legs', '#7CB342'), 'Character_Legs', 'legs')
    leg.position.set(sx * 0.36, 0.36, 0.15)
    group.add(leg)
    parts.legs.push(leg)
  }

  const tail = mesh(new THREE.ConeGeometry(0.4, 1.5, 12), c('tail', '#8BC34A'), 'Character_Tail', 'tail')
  tail.rotation.x = Math.PI / 2.25
  tail.position.set(0, 1.1, -1.35)
  group.add(tail)

  const spikeGeo = new THREE.ConeGeometry(0.2, 0.4, 8)
  for (let i = 0; i < 3; i++) {
    const spike = mesh(spikeGeo, c('spikes', '#FF7043'), 'Character_Accessories', 'spikes')
    spike.position.set(0, 1.75 - i * 0.12, 0.35 - i * 0.62)
    group.add(spike)
    parts.accessories.push(spike)
  }

  parts.body = body
  parts.head = head
  parts.tail = tail
  addShadowBlob(group, 1.0)
  return { group, parts }
}

function buildCat(colors: Record<string, string>): { group: THREE.Group; parts: RigParts } {
  const c = (region: string, fallback: string) => colors[region] ?? fallback
  const group = new THREE.Group()
  const parts: RigParts = { legs: [], wings: [], ears: [], flames: [], accessories: [] }

  const body = mesh(new THREE.SphereGeometry(1, 20, 16), c('body', '#FFCC80'), 'Character_Body', 'body')
  body.scale.set(0.82, 1.0, 0.72)
  body.position.y = 0.95
  group.add(body)

  const head = mesh(new THREE.SphereGeometry(0.56, 20, 16), c('head', '#FFB74D'), 'Character_Head', 'head')
  head.position.set(0, 1.9, 0.05)
  group.add(head)
  addEyes(0.52, 1.98, 0.22, group)

  const earGeo = new THREE.ConeGeometry(0.18, 0.42, 8)
  for (const sx of [-1, 1]) {
    const ear = mesh(earGeo, c('ears', '#FFB74D'), 'Character_Ears', 'ears')
    ear.position.set(sx * 0.3, 2.35, 0)
    group.add(ear)
    parts.ears.push(ear)
  }

  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.8, -0.55),
    new THREE.Vector3(0.45, 0.85, -0.8),
    new THREE.Vector3(0.75, 1.3, -0.75),
    new THREE.Vector3(0.8, 1.8, -0.55),
  ])
  const tail = mesh(new THREE.TubeGeometry(curve, 16, 0.09, 8), c('tail', '#FFA726'), 'Character_Tail', 'tail')
  group.add(tail)

  const nose = new THREE.Mesh(
    new THREE.SphereGeometry(0.05, 8, 6),
    new THREE.MeshStandardMaterial({ color: '#8D5524' })
  )
  nose.position.set(0, 1.8, 0.58)
  nose.name = 'Character_Nose'
  group.add(nose)

  parts.body = body
  parts.head = head
  parts.tail = tail
  addShadowBlob(group, 0.75)
  return { group, parts }
}

function buildRocket(colors: Record<string, string>): { group: THREE.Group; parts: RigParts } {
  const c = (region: string, fallback: string) => colors[region] ?? fallback
  const group = new THREE.Group()
  const parts: RigParts = { legs: [], wings: [], ears: [], flames: [], accessories: [] }

  const body = mesh(new THREE.CapsuleGeometry(0.5, 1.4, 6, 14), c('body', '#CFD8DC'), 'Character_Body', 'body')
  body.position.y = 1.5
  group.add(body)

  const nose = mesh(new THREE.ConeGeometry(0.5, 0.7, 14), c('nose', '#EF5350'), 'Character_Accessories', 'nose')
  nose.position.y = 2.8
  group.add(nose)
  parts.accessories.push(nose)

  const finGeo = new THREE.BoxGeometry(0.08, 0.55, 0.42)
  for (let i = 0; i < 3; i++) {
    const a = (i * 2 * Math.PI) / 3
    const fin = mesh(finGeo, c('fins', '#EF5350'), 'Character_Fins', 'fins')
    fin.position.set(Math.sin(a) * 0.5, 0.45, Math.cos(a) * 0.5)
    fin.rotation.y = a
    group.add(fin)
  }
  // keep refs for coloring by region (userData drives application anyway)

  const ring = mesh(new THREE.TorusGeometry(0.22, 0.05, 8, 18), '#546E7A', 'Character_WindowRing')
  ring.position.set(0, 1.75, 0.5)
  group.add(ring)
  const glass = mesh(new THREE.CircleGeometry(0.2, 18), c('window', '#4FC3F7'), 'Character_Window', 'window')
  glass.position.set(0, 1.75, 0.51)
  group.add(glass)
  parts.window = glass

  const flameGeo = new THREE.ConeGeometry(0.22, 0.75, 8)
  for (let i = 0; i < 3; i++) {
    const a = (i * 2 * Math.PI) / 3
    const flame = mesh(flameGeo, c('flames', '#FFB74D'), 'Character_Flames', 'flames')
    flame.rotation.x = Math.PI
    flame.position.set(Math.sin(a) * 0.22, -0.15, Math.cos(a) * 0.22)
    group.add(flame)
    parts.flames.push(flame)
  }

  parts.body = body
  addShadowBlob(group, 0.8)
  return { group, parts }
}

function buildFish(colors: Record<string, string>): { group: THREE.Group; parts: RigParts } {
  const c = (region: string, fallback: string) => colors[region] ?? fallback
  const group = new THREE.Group()
  const parts: RigParts = { legs: [], wings: [], ears: [], flames: [], accessories: [] }

  const body = mesh(new THREE.SphereGeometry(1, 20, 16), c('body', '#FF8A65'), 'Character_Body', 'body')
  body.scale.set(0.58, 0.82, 1.25)
  body.position.y = 1.0
  group.add(body)

  const tail = mesh(new THREE.ConeGeometry(0.42, 0.8, 10), c('tailfin', '#FF7043'), 'Character_Tail', 'tailfin')
  tail.rotation.x = -Math.PI / 2
  tail.scale.z = 0.22
  tail.position.set(0, 1.02, -1.15)
  group.add(tail)

  const dorsal = mesh(new THREE.ConeGeometry(0.28, 0.45, 8), c('dorsalfin', '#FFD54F'), 'Character_Accessories', 'dorsalfin')
  dorsal.scale.z = 0.22
  dorsal.position.set(0, 1.8, -0.1)
  group.add(dorsal)
  parts.accessories.push(dorsal)

  const finGeo = new THREE.ConeGeometry(0.22, 0.42, 8)
  for (const sx of [-1, 1]) {
    const fin = mesh(finGeo, c('sidefin', '#FFD54F'), 'Character_Arms', 'sidefin')
    fin.scale.z = 0.2
    fin.rotation.z = sx * 0.9
    fin.position.set(sx * 0.58, 0.95, 0.3)
    group.add(fin)
  }

  addEyes(0.55, 1.2, 0.3, group)

  parts.body = body
  parts.tail = tail
  addShadowBlob(group, 0.85)
  return { group, parts }
}

function buildButterfly(colors: Record<string, string>): { group: THREE.Group; parts: RigParts } {
  const c = (region: string, fallback: string) => colors[region] ?? fallback
  const group = new THREE.Group()
  const parts: RigParts = { legs: [], wings: [], ears: [], flames: [], accessories: [] }

  const body = mesh(new THREE.CapsuleGeometry(0.18, 0.9, 4, 10), c('body', '#A1887F'), 'Character_Body', 'body')
  body.position.y = 1.2
  group.add(body)

  const head = mesh(new THREE.SphereGeometry(0.22, 14, 10), c('head', '#8D6E63'), 'Character_Head', 'head')
  head.position.y = 1.9
  group.add(head)
  addEyes(0.18, 1.95, 0.09, group)

  const wingGeo = new THREE.SphereGeometry(0.55, 16, 12)
  const wingCfg = [
    { x: -0.6, y: 1.5, rotY: 0.5 },
    { x: 0.6, y: 1.5, rotY: -0.5 },
    { x: -0.48, y: 0.85, rotY: -0.35 },
    { x: 0.48, y: 0.85, rotY: 0.35 },
  ]
  for (const wcfg of wingCfg) {
    const wing = mesh(wingGeo, c('wings', '#CE93D8'), 'Character_Wings', 'wings')
    wing.scale.set(0.78, 0.16, 1.0)
    wing.position.set(wcfg.x, wcfg.y, -0.05)
    wing.rotation.y = wcfg.rotY
    group.add(wing)
    parts.wings.push(wing)
  }

  const antGeo = new THREE.CylinderGeometry(0.015, 0.015, 0.45, 6)
  for (const sx of [-1, 1]) {
    const ant = mesh(antGeo, '#5D4037', 'Character_Antenna')
    ant.position.set(sx * 0.1, 2.2, 0)
    ant.rotation.z = sx * 0.5
    group.add(ant)
  }

  parts.body = body
  parts.head = head
  addShadowBlob(group, 0.7)
  return { group, parts }
}

const BUILDERS: Record<string, (colors: Record<string, string>) => { group: THREE.Group; parts: RigParts }> = {
  'dinosaur-main': buildDinosaur,
  'cat-main': buildCat,
  'rocket-main': buildRocket,
  'fish-main': buildFish,
  'butterfly-main': buildButterfly,
}

// ------------------------------------------------------------- animator
function createProceduralUpdate(parts: RigParts): RigUpdate {
  return (dt: number, elapsed: number, anim: ProceduralAnimationId, animTime: number, moving: number, airborne: boolean) => {
    const t = elapsed
    // defaults - everything settles back to base pose each frame
    if (parts.body) {
      parts.body.rotation.z = 0
      parts.body.rotation.x = 0
    }
    if (anim === 'idle') {
      if (parts.body) parts.body.position.y = (parts.body.userData.baseY ?? parts.body.position.y) + Math.sin(t * 2) * 0.02
      if (parts.head) parts.head.rotation.z = Math.sin(t * 1.3) * 0.06
      if (parts.tail) parts.tail.rotation.y = Math.sin(t * 2.2) * 0.18
      parts.wings.forEach((w, i) => { w.rotation.z = Math.sin(t * 3 + i) * 0.12 })
      parts.flames.forEach((f) => { f.scale.setScalar(0.9 + Math.sin(t * 9) * 0.12) })
    } else if (anim === 'walk' || anim === 'run') {
      const freq = anim === 'run' ? 10 : 6
      const amp = anim === 'run' ? 0.8 : 0.5
      parts.legs.forEach((leg, i) => {
        leg.rotation.x = Math.sin(t * freq + i * Math.PI) * amp
      })
      if (parts.body) {
        parts.body.position.y = (parts.body.userData.baseY ?? parts.body.position.y) + Math.abs(Math.sin(t * freq / 2)) * (anim === 'run' ? 0.06 : 0.035)
        parts.body.rotation.x = anim === 'run' ? 0.1 : 0.03
      }
      if (parts.tail) parts.tail.rotation.y = Math.sin(t * freq) * 0.3
      parts.wings.forEach((w, i) => { w.rotation.z = Math.sin(t * freq + i) * 0.35 })
      parts.flames.forEach((f) => { f.scale.setScalar(1 + Math.sin(t * freq * 2) * 0.2) })
      if (moving > 0 && parts.body) {
        // lean into movement handled by caller rotating the group
      }
    } else if (anim === 'jump' || airborne) {
      parts.legs.forEach((leg) => { leg.rotation.x = -0.7 })
      if (parts.body) parts.body.scale.y = 0.92
      parts.wings.forEach((w, i) => { w.rotation.z = 0.5 * (i < 2 ? 1 : -1) })
      parts.flames.forEach((f) => { f.scale.setScalar(1.35) })
    } else if (anim === 'wave') {
      if (parts.head) parts.head.rotation.z = Math.sin(animTime * 10) * 0.22
      if (parts.tail) parts.tail.rotation.y = Math.sin(animTime * 8) * 0.35
    } else if (anim === 'dance') {
      if (parts.body) {
        parts.body.rotation.z = Math.sin(animTime * 6) * 0.12
        parts.body.position.y = (parts.body.userData.baseY ?? parts.body.position.y) + Math.abs(Math.sin(animTime * 8)) * 0.08
      }
      parts.wings.forEach((w, i) => { w.rotation.z = Math.sin(animTime * 10 + i) * 0.6 })
      if (parts.tail) parts.tail.rotation.y = Math.sin(animTime * 5) * 0.5
    } else if (anim === 'celebrate') {
      parts.legs.forEach((leg) => { leg.rotation.x = -0.5 })
      if (parts.body) {
        parts.body.position.y = (parts.body.userData.baseY ?? parts.body.position.y) + Math.abs(Math.sin(animTime * 9)) * 0.15
      }
      parts.wings.forEach((w, i) => { w.rotation.z = Math.sin(animTime * 12 + i) * 0.7 })
    }
  }
}

function createClipUpdate(
  mixer: THREE.AnimationMixer,
  actions: Record<string, THREE.AnimationAction>
): RigUpdate {
  let current: string | null = null
  return (dt: number, _elapsed: number, anim: ProceduralAnimationId, _animTime: number, moving: number, airborne: boolean) => {
    let target = anim
    if (airborne && actions['jump']) target = 'jump'
    else if (moving > 0.1 && actions[target] === undefined) {
      target = moving > 4 ? 'run' : 'walk'
      if (actions[target] === undefined) target = 'idle'
    }
    if (!actions[target]) target = actions['idle'] ? 'idle' : target
    if (current !== target) {
      if (current && actions[current]) actions[current].fadeOut(0.2)
      if (actions[target]) actions[target].reset().fadeIn(0.2).play()
      current = target
    }
    mixer.update(dt)
  }
}

// ------------------------------------------------------------- GLB loader
async function buildGltf(
  config: CharacterConfig,
  colors: Record<string, string>
): Promise<{ group: THREE.Group; parts: RigParts; update: RigUpdate }> {
  const loader = new GLTFLoader()
  const gltf = await loader.loadAsync(config.glbPath!)
  const group = gltf.scene
  group.traverse((obj) => {
    const m = obj as THREE.Mesh
    if (!m.isMesh) return
    // Map mesh name -> region via the colorableParts config
    const part = config.colorableParts.find((p) => p.mesh === m.name)
    if (part) {
      m.userData.region = part.region
      const material = (m.material as THREE.MeshStandardMaterial).clone()
      material.color = new THREE.Color(colors[part.region] ?? part.defaultColor)
      m.material = material
    }
  })
  const parts: RigParts = { legs: [], wings: [], ears: [], flames: [], accessories: [] }
  group.traverse((obj) => {
    const name = obj.name
    if (name === 'Character_Head') parts.head = obj
    else if (name === 'Character_Body') parts.body = obj
    else if (name === 'Character_Tail') parts.tail = obj
    else if (name === 'Character_Legs') parts.legs.push(obj)
    else if (name === 'Character_Wings') parts.wings.push(obj)
    else if (name === 'Character_Ears') parts.ears.push(obj)
    else if (name === 'Character_Flames') parts.flames.push(obj)
    else if (name === 'Character_Window') parts.window = obj
  })

  const mixer = new THREE.AnimationMixer(group)
  const actions: Record<string, THREE.AnimationAction> = {}
  for (const clip of gltf.animations || []) {
    const id = clip.name.toLowerCase()
    if (['idle', 'walk', 'run', 'jump', 'wave', 'dance', 'celebrate'].includes(id)) {
      actions[id] = mixer.clipAction(clip)
    }
  }
  const update =
    Object.keys(actions).length > 0
      ? createClipUpdate(mixer, actions)
      : createProceduralUpdate(parts)
  return { group, parts, update }
}

// ------------------------------------------------------------- public API
export async function buildCharacter(
  config: CharacterConfig,
  colors: Record<string, string> = {}
): Promise<CharacterRig> {
  let group: THREE.Group
  let parts: RigParts
  let updateFn: RigUpdate

  if (config.source === 'gltf' && config.glbPath) {
    try {
      const built = await buildGltf(config, colors)
      group = built.group
      parts = built.parts
      updateFn = built.update
    } catch {
      // Missing GLB -> fall back to a capsule placeholder that can still be colored
      const body = mesh(new THREE.CapsuleGeometry(0.5, 1.2, 6, 12), colors['body'] ?? '#BDBDBD', 'Character_Body', 'body')
      body.position.y = 1.1
      group = new THREE.Group()
      group.add(body)
      addShadowBlob(group, 0.8)
      parts = { legs: [], wings: [], ears: [], flames: [], accessories: [], body }
      updateFn = createProceduralUpdate(parts)
    }
  } else {
    const builder = BUILDERS[config.id]
    const built = builder
      ? builder(colors)
      : buildDinosaur(colors) // safe fallback
    group = built.group
    parts = built.parts
    // remember base positions for procedural bobbing
    group.traverse((obj) => {
      obj.userData.baseY = obj.position.y
      obj.userData.baseScaleY = obj.scale.y
    })
    updateFn = createProceduralUpdate(parts)
  }

  const defaults: Record<string, string> = {}
  for (const p of config.colorableParts) defaults[p.region] = p.defaultColor

  let anim: ProceduralAnimationId = 'idle'
  let animTime = 0

  const rig: CharacterRig = {
    group,
    config,
    parts,
    setAnimation(id) {
      anim = id
      animTime = 0
    },
    update(dt, elapsed, moving = 0, airborne = false) {
      animTime += dt
      if (ANIM_DURATION[anim] !== Infinity && animTime > ANIM_DURATION[anim]) {
        anim = 'idle'
        animTime = 0
      }
      updateFn(dt, elapsed, anim, animTime, moving, airborne)
    },
    applyColors(newColors: Record<string, string>) {
      const merged = { ...defaults, ...newColors }
      group.traverse((obj) => {
        const m = obj as THREE.Mesh
        if (!m.isMesh) return
        const region = m.userData.region as string | undefined
        if (!region) return
        const material = m.material as THREE.MeshStandardMaterial
        material.color.set(merged[region] ?? material.color)
      })
    },
    dispose() {
      group.traverse((obj) => {
        const m = obj as THREE.Mesh
        if (m.isMesh) {
          m.geometry.dispose()
          const material = m.material as THREE.Material
          material.dispose()
        }
      })
    },
  }

  rig.applyColors(colors)
  return rig
}
