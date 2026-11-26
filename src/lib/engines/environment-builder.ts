import * as THREE from 'three'
import type { EnvironmentConfig } from '@/lib/config/types'

/**
 * Environment builder - light procedural worlds for the 3D viewer and the
 * adventure game. All props are simple low-poly geometry so scenes stay fast
 * on average phones.
 */

export interface BuiltEnvironment {
  group: THREE.Group
  groundRadius: number
  dispose: () => void
}

function tree(x: number, z: number, scale = 1): THREE.Group {
  const g = new THREE.Group()
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.26, 1.4, 8),
    new THREE.MeshStandardMaterial({ color: '#8D6E63', roughness: 1 })
  )
  trunk.position.y = 0.7
  const crown = new THREE.Mesh(
    new THREE.SphereGeometry(0.95, 12, 10),
    new THREE.MeshStandardMaterial({ color: '#66BB6A', roughness: 1 })
  )
  crown.position.y = 1.8
  crown.scale.y = 1.15
  g.add(trunk, crown)
  g.position.set(x, 0, z)
  g.scale.setScalar(scale)
  return g
}

function rock(x: number, z: number, scale = 1): THREE.Mesh {
  const r = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.55, 0),
    new THREE.MeshStandardMaterial({ color: '#B0BEC5', roughness: 1 })
  )
  r.position.set(x, 0.35 * scale, z)
  r.scale.setScalar(scale)
  r.rotation.set(Math.random(), Math.random(), 0)
  return r
}

function flower(x: number, z: number): THREE.Group {
  const g = new THREE.Group()
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.03, 0.03, 0.5, 6),
    new THREE.MeshStandardMaterial({ color: '#7CB342' })
  )
  stem.position.y = 0.25
  const colors = ['#EF5350', '#FFD54F', '#CE93D8', '#FF8A65']
  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 8, 8),
    new THREE.MeshStandardMaterial({ color: colors[Math.floor(Math.random() * colors.length)] })
  )
  head.position.y = 0.55
  g.add(stem, head)
  g.position.set(x, 0, z)
  return g
}

function starProp(x: number, y: number, z: number): THREE.Mesh {
  const s = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.28, 0),
    new THREE.MeshStandardMaterial({ color: '#FFE082', roughness: 0.4, emissive: '#FFC107', emissiveIntensity: 0.35 })
  )
  s.position.set(x, y, z)
  return s
}

function bubble(x: number, y: number, z: number): THREE.Mesh {
  const b = new THREE.Mesh(
    new THREE.SphereGeometry(0.18 + Math.random() * 0.2, 10, 8),
    new THREE.MeshStandardMaterial({ color: '#E0F7FA', transparent: true, opacity: 0.45, roughness: 0.2 })
  )
  b.position.set(x, y, z)
  return b
}

export function buildEnvironment(env: EnvironmentConfig, withGround = true): BuiltEnvironment {
  const group = new THREE.Group()
  const disposables: THREE.BufferGeometry[] = []
  group.traverse((o) => {
    const m = o as THREE.Mesh
    if (m.isMesh) disposables.push(m.geometry)
  })

  if (withGround) {
    const ground = new THREE.Mesh(
      new THREE.CircleGeometry(env.groundRadius, 40),
      new THREE.MeshStandardMaterial({ color: env.groundColor, roughness: 1 })
    )
    ground.rotation.x = -Math.PI / 2
    ground.receiveShadow = false
    group.add(ground)
  }

  const R = env.groundRadius
  const rnd = (min: number, max: number) => min + Math.random() * (max - min)

  switch (env.propSet) {
    case 'trees':
      for (let i = 0; i < 16; i++) {
        const a = Math.random() * Math.PI * 2
        const r = rnd(R * 0.45, R * 0.85)
        group.add(tree(Math.sin(a) * r, Math.cos(a) * r, rnd(0.8, 1.5)))
      }
      for (let i = 0; i < 6; i++) {
        const a = Math.random() * Math.PI * 2
        const r = rnd(R * 0.3, R * 0.8)
        group.add(rock(Math.sin(a) * r, Math.cos(a) * r, rnd(0.7, 1.3)))
      }
      break
    case 'rocks':
      for (let i = 0; i < 10; i++) {
        const a = Math.random() * Math.PI * 2
        const r = rnd(R * 0.3, R * 0.85)
        group.add(rock(Math.sin(a) * r, Math.cos(a) * r, rnd(0.6, 1.8)))
      }
      {
        const volcano = new THREE.Mesh(
          new THREE.ConeGeometry(4, 5, 10),
          new THREE.MeshStandardMaterial({ color: '#BF8978', roughness: 1 })
        )
        const a = Math.random() * Math.PI * 2
        volcano.position.set(Math.sin(a) * R * 0.6, 2.5, Math.cos(a) * R * 0.6)
        group.add(volcano)
      }
      break
    case 'flowers':
      for (let i = 0; i < 24; i++) {
        const a = Math.random() * Math.PI * 2
        const r = rnd(3, R * 0.85)
        group.add(flower(Math.sin(a) * r, Math.cos(a) * r))
      }
      for (let i = 0; i < 6; i++) {
        const a = Math.random() * Math.PI * 2
        const r = rnd(R * 0.4, R * 0.8)
        group.add(tree(Math.sin(a) * r, Math.cos(a) * r, rnd(0.9, 1.3)))
      }
      break
    case 'stars':
      for (let i = 0; i < 26; i++) {
        const a = Math.random() * Math.PI * 2
        const r = rnd(R * 0.2, R * 0.9)
        group.add(starProp(Math.sin(a) * r, rnd(1.5, 6), Math.cos(a) * r))
      }
      for (let i = 0; i < 5; i++) {
        const a = Math.random() * Math.PI * 2
        const r = rnd(R * 0.3, R * 0.8)
        const planet = new THREE.Mesh(
          new THREE.SphereGeometry(rnd(1, 2.2), 14, 12),
          new THREE.MeshStandardMaterial({
            color: ['#9FA8DA', '#F48FB1', '#80CBC4'][i % 3],
            roughness: 0.8,
          })
        )
        planet.position.set(Math.sin(a) * r, rnd(1, 2.5), Math.cos(a) * r)
        group.add(planet)
      }
      break
    case 'bubbles':
      for (let i = 0; i < 30; i++) {
        const a = Math.random() * Math.PI * 2
        const r = rnd(2, R * 0.85)
        group.add(bubble(Math.sin(a) * r, rnd(0.5, 5), Math.cos(a) * r))
      }
      for (let i = 0; i < 8; i++) {
        const a = Math.random() * Math.PI * 2
        const r = rnd(R * 0.3, R * 0.8)
        const seaweed = new THREE.Mesh(
          new THREE.ConeGeometry(0.3, rnd(1.5, 3), 6),
          new THREE.MeshStandardMaterial({ color: '#43A047', roughness: 1 })
        )
        seaweed.position.set(Math.sin(a) * r, 1, Math.cos(a) * r)
        group.add(seaweed)
      }
      break
  }

  return {
    group,
    groundRadius: env.groundRadius,
    dispose: () => {
      disposables.forEach((g) => g.dispose())
      group.traverse((o) => {
        const m = o as THREE.Mesh
        if (m.isMesh) (m.material as THREE.Material).dispose()
      })
    },
  }
}

/** Standard lighting rig per environment. */
export function addLights(scene: THREE.Scene, env: EnvironmentConfig, highQuality: boolean) {
  const hemi = new THREE.HemisphereLight(0xffffff, env.groundColor, 1.05)
  scene.add(hemi)
  const dir = new THREE.DirectionalLight(0xffffff, 1.6)
  dir.position.set(6, 10, 6)
  if (highQuality) {
    dir.castShadow = true
    dir.shadow.mapSize.set(1024, 1024)
    dir.shadow.camera.left = -15
    dir.shadow.camera.right = 15
    dir.shadow.camera.top = 15
    dir.shadow.camera.bottom = -15
  }
  scene.add(dir)
  return { hemi, dir }
}
