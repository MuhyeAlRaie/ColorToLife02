'use client'

/**
 * Audio engine. Web Audio API synthesizes all sound effects locally (no
 * audio downloads by default). Background music files can be registered in
 * src/lib/config/audio.config - when a file exists it is lazy-loaded on
 * first user gesture; when it does not, no download happens at all.
 *
 * Mobile browsers require a user gesture before audio can start: the engine
 * unlocks itself on the first pointerdown event.
 */

type SfxId =
  | 'tap'
  | 'jump'
  | 'collect'
  | 'checkpoint'
  | 'win'
  | 'error'
  | 'flip'
  | 'match'

let ctx: AudioContext | null = null
let master: GainNode | null = null
let muted = false
let unlocked = false

function ensureCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    if (!AC) return null
    ctx = new AC()
    master = ctx.createGain()
    master.gain.value = 0.5
    master.connect(ctx.destination)
  }
  return ctx
}

function unlock() {
  const c = ensureCtx()
  if (c && !unlocked) {
    unlocked = true
    if (c.state === 'suspended') c.resume().catch(() => undefined)
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener('pointerdown', unlock, { once: false, passive: true })
}

function tone(freq: number, dur: number, type: OscillatorType = 'sine', vol = 0.22, delay = 0) {
  const c = ensureCtx()
  if (!c || !master || muted) return
  const osc = c.createOscillator()
  const gain = c.createGain()
  osc.type = type
  osc.frequency.value = freq
  const t0 = c.currentTime + delay
  gain.gain.setValueAtTime(0, t0)
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.015)
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur)
  osc.connect(gain)
  gain.connect(master)
  osc.start(t0)
  osc.stop(t0 + dur + 0.05)
}

function sweep(f0: number, f1: number, dur: number, vol = 0.22) {
  const c = ensureCtx()
  if (!c || !master || muted) return
  const osc = c.createOscillator()
  const gain = c.createGain()
  osc.type = 'triangle'
  const t0 = c.currentTime
  osc.frequency.setValueAtTime(f0, t0)
  osc.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t0 + dur)
  gain.gain.setValueAtTime(vol, t0)
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur)
  osc.connect(gain)
  gain.connect(master)
  osc.start(t0)
  osc.stop(t0 + dur + 0.05)
}

export const sfx = {
  tap() {
    tone(660, 0.08, 'triangle', 0.15)
  },
  jump() {
    sweep(300, 720, 0.22)
  },
  collect() {
    tone(880, 0.12, 'sine', 0.2)
    tone(1320, 0.16, 'sine', 0.2, 0.08)
  },
  checkpoint() {
    tone(523, 0.12, 'triangle', 0.2)
    tone(659, 0.12, 'triangle', 0.2, 0.1)
    tone(784, 0.18, 'triangle', 0.2, 0.2)
  },
  win() {
    ;[523, 659, 784, 1047].forEach((f, i) => tone(f, 0.25, 'triangle', 0.22, i * 0.13))
  },
  error() {
    sweep(220, 110, 0.3, 0.18)
  },
  flip() {
    tone(440, 0.06, 'square', 0.08)
  },
  match() {
    tone(700, 0.1, 'sine', 0.18)
    tone(1050, 0.14, 'sine', 0.18, 0.07)
  },
}

export function playSfx(id: SfxId) {
  if (!unlocked) unlock()
  sfx[id]()
}

export function setMuted(value: boolean) {
  muted = value
}

export function isMuted() {
  return muted
}
