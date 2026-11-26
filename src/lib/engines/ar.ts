import * as THREE from 'three'
import { getCharacter } from '@/lib/config/characters'
import { buildCharacter, type CharacterRig } from './character-factory'
import { createRenderer, isLowEndDevice } from './three-setup'

/**
 * AR engine (WebXR immersive-ar with hit-test placement).
 *
 * Compatibility is detected explicitly: when the device or browser cannot
 * run AR, callers receive supported=false and show the 3D viewer fallback
 * instead of an AR button (per the platform requirement of never showing a
 * broken AR button).
 */
export async function isArSupported(): Promise<boolean> {
  if (typeof navigator === 'undefined') return false
  const xr = (navigator as Navigator).xr
  if (!xr?.isSessionSupported) return false
  try {
    return await xr.isSessionSupported('immersive-ar')
  } catch {
    return false
  }
}

export interface ArHandle {
  dispose: () => void
  startSession: () => Promise<void>
  rotate: (dir: number) => void
  scaleBy: (factor: number) => void
  isPlaced: () => boolean
}

export type ArStatus = 'idle' | 'running' | 'ended' | 'error'

export async function createArExperience(
  container: HTMLElement,
  characterId: string,
  colors: Record<string, string>,
  onStatus: (s: ArStatus) => void
): Promise<ArHandle> {
  const highQuality = !isLowEndDevice()
  const canvas = document.createElement('canvas')
  canvas.style.width = '100%'
  canvas.style.height = '100%'
  container.appendChild(canvas)
  const renderer = createRenderer(canvas, highQuality)
  renderer.xr.enabled = true

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(60, 1, 0.01, 40)
  scene.add(new THREE.HemisphereLight(0xffffff, 0xbbbbff, 1.4))
  const sun = new THREE.DirectionalLight(0xffffff, 1.4)
  sun.position.set(2, 5, 2)
  scene.add(sun)

  const config = getCharacter(characterId)
  const rig = await buildCharacter(config!, colors)
  rig.group.visible = false
  rig.group.scale.setScalar(0.6)
  scene.add(rig.group)

  const clock = new THREE.Clock()
  let hitTestSource: XRHitTestSource | null = null
  let refSpace: XRReferenceSpace | null = null
  let session: XRSession | null = null

  renderer.setAnimationLoop((_, frame) => {
    const dt = clock.getDelta()
    rig.update(dt, clock.elapsedTime)
    if (frame && hitTestSource && refSpace) {
      const results = frame.getHitTestResults(hitTestSource)
      if (results.length > 0 && !rig.group.visible) {
        const pose = results[0].getPose(refSpace)
        if (pose) {
          const m = new THREE.Matrix4().fromArray(pose.transform.matrix)
          rig.group.position.setFromMatrixPosition(m)
          rig.group.visible = true
        }
      }
    }
    renderer.render(scene, camera)
  })

  async function startSession() {
    const xr = (navigator as Navigator).xr
    try {
      session = await xr!.requestSession('immersive-ar', {
        requiredFeatures: ['hit-test'],
        optionalFeatures: ['dom-overlay'],
      })
      onStatus('running')
      refSpace = await session.requestReferenceSpace('local')
      const viewerSpace = await session.requestReferenceSpace('viewer')
      const src = (await session.requestHitTestSource?.({ space: viewerSpace })) ?? null
      hitTestSource = src
      await renderer.xr.setSession(session)

      session.addEventListener('select', () => {
        if (rig.group.visible) {
          // lock the character at the current surface point
          hitTestSource = null
        }
      })
      session.addEventListener('end', () => {
        onStatus('ended')
        rig.group.visible = false
      })
    } catch {
      onStatus('error')
      throw new Error('ar-session-failed')
    }
  }

  const handle: ArHandle = {
    isPlaced: () => rig.group.visible,
    async startSession() {
      await startSession()
    },
    rotate(dir: number) {
      rig.group.rotation.y += dir * 0.4
    },
    scaleBy(factor: number) {
      const s = THREE.MathUtils.clamp(rig.group.scale.x * factor, 0.15, 3)
      rig.group.scale.setScalar(s)
    },
    dispose() {
      session?.end().catch(() => undefined)
      renderer.setAnimationLoop(null)
      rig.dispose()
      renderer.dispose()
      canvas.remove()
    },
  }
  return handle
}
