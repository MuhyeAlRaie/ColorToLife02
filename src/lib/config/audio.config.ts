/**
 * Audio configuration.
 *
 * The engine (src/lib/engines/audio.ts) synthesizes all sound effects with
 * the Web Audio API - no audio downloads by default. Optionally register
 * real audio files below; they are lazy-loaded on the first user gesture
 * ONLY when present, otherwise they are never downloaded.
 *
 * Place files under /public/assets/audio/... and register them here.
 * See docs/content-management/adding-audio.md.
 */
export interface AudioTrack {
  id: string
  /** Path under /public, e.g. /assets/audio/music/meadow.mp3 */
  src: string
  loop: boolean
  volume: number
}

export const audioConfig = {
  /** Background music for game/viewer pages. Empty = no music downloads. */
  music: [] as AudioTrack[],
  /** Per-game background music keyed by game id. */
  gameMusic: {} as Record<string, AudioTrack>,
  /** Master volume 0..1 for synthesized sound effects. */
  sfxVolume: 0.5,
}
