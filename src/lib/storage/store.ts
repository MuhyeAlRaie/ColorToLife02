'use client'

/**
 * Client-side storage helper (LocalStorage).
 * Only non-personal preferences and locally generated content are stored.
 * Nothing ever leaves the device.
 */

export interface ScanResultStored {
  worksheetId: string
  characterId: string
  /** regionId -> hex color */
  colors: Record<string, string>
  uncolored: string[]
  confidence: number
  timestamp: number
}

const KEYS = {
  lang: 'vortigate:lang',
  lastScan: 'vortigate:lastScan',
  custom: (characterId: string) => `vortigate:custom:${characterId}`,
  gameProgress: 'vortigate:gameProgress',
  audioMuted: 'vortigate:audioMuted',
}

function safeGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key)
  } catch {
    return null
  }
}

function safeSet(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value)
  } catch {
    /* storage full or blocked - ignore */
  }
}

export const store = {
  saveScan(result: ScanResultStored) {
    safeSet(KEYS.lastScan, JSON.stringify(result))
    safeSet(KEYS.custom(result.characterId), JSON.stringify(result))
  },
  getLastScan(): ScanResultStored | null {
    const raw = safeGet(KEYS.lastScan)
    if (!raw) return null
    try {
      return JSON.parse(raw) as ScanResultStored
    } catch {
      return null
    }
  },
  getCustomization(characterId: string): ScanResultStored | null {
    const raw = safeGet(KEYS.custom(characterId))
    if (!raw) return null
    try {
      return JSON.parse(raw) as ScanResultStored
    } catch {
      return null
    }
  },
  saveGameProgress(characterId: string, data: unknown) {
    safeSet(`${KEYS.gameProgress}:${characterId}`, JSON.stringify(data))
  },
  getGameProgress<T>(characterId: string): T | null {
    const raw = safeGet(`${KEYS.gameProgress}:${characterId}`)
    if (!raw) return null
    try {
      return JSON.parse(raw) as T
    } catch {
      return null
    }
  },
  setAudioMuted(muted: boolean) {
    safeSet(KEYS.audioMuted, muted ? '1' : '0')
  },
  isAudioMuted(): boolean {
    return safeGet(KEYS.audioMuted) === '1'
  },
}
