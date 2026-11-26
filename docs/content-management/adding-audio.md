# Adding Audio, Music and Sound Effects

## How audio works here

- **Sound effects (jump, collect, checkpoint, win, error, tap, flip, match)
  are synthesized** with the Web Audio API in
  `src/lib/engines/audio.ts`. They cost zero downloads and always work —
  this is the default and requires no asset files.
- **Optional real audio files** (background music, character voice lines)
  are registered in `src/lib/config/audio.config.ts` and lazy-loaded on the
  first user gesture only when the file actually exists. Nothing is
  downloaded for entries you do not register.

## Supported formats & settings

| Use | Format | Settings |
| --- | --- | --- |
| Music beds | MP3 or M4A (AAC) | 128 kbps, stereo, ≤ 2 min, looped |
| SFX alternatives | MP3 or OGG | 96 kbps, mono, ≤ 3 s |
| Voice instructions | MP3 | 96 kbps, mono, normalized loudness |

Name files in lowercase kebab-case: `meadow-theme.mp3`,
`dinosaur-roar.mp3`.

## Folder organization

```
/public/assets/audio/
  music/            background beds (game/viewer)
  sound-effects/    optional file-based SFX (rarely needed; synth covers it)
  voice/            character sounds / voice instructions
```

## Registering audio

`src/lib/config/audio.config.ts`:

```ts
export const audioConfig = {
  music: [
    { id: 'meadow-theme', src: '/assets/audio/music/meadow-theme.mp3',
      loop: true, volume: 0.35 },
  ],
  gameMusic: {
    'my-character-adventure': {
      id: 'adventure-theme',
      src: '/assets/audio/music/adventure-theme.mp3',
      loop: true, volume: 0.4,
    },
  },
  sfxVolume: 0.5,
}
```

## Usage rules

- **Volume**: keep music ≤ 0.4 — children wear headphones.
- **Muting**: the engine exposes `setMuted()`; the preference is stored in
  LocalStorage (`vortigate:audioMuted`) via `src/lib/storage/store.ts`.
- **Mobile restrictions**: audio starts only after a user gesture. The
  engine unlocks the AudioContext on the first `pointerdown` — never play
  sound on page load.
- **Lazy loading**: create `<audio>`/fetch only when the user enters the
  page that needs the track; never preload all audio at startup.
- **Character sounds / voice**: register per character in
  `audioConfig.gameMusic` (or extend the config with a `voice:` section
  following the same `AudioTrack` shape) and trigger from the character
  views.

## Changing synthesized SFX

Open `src/lib/engines/audio.ts` — each effect is a small function
(`tone`, `sweep`, or a composition):

```ts
collect() {
  tone(880, 0.12, 'sine', 0.2)          // pitch, duration, wave, volume
  tone(1320, 0.16, 'sine', 0.2, 0.08)   // delayed by 0.08 s
}
```

Tune frequencies to taste; keep volumes ≤ 0.25 to avoid clipping. Master
volume comes from `audioConfig.sfxVolume`.

## Testing

1. Desktop: trigger every effect (tap, jump, collect, checkpoint, win,
   error, flip, match).
2. Phone: confirm sound after the first touch, and that music (if
   registered) loops without stutter.
3. Confirm no audio file is downloaded when the config is empty
   (DevTools → Network).
4. Validation checklist, publish.
