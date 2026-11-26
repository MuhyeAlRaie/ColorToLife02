/**
 * Shared configuration types for the Vortigate platform.
 *
 * ALL website content is defined through config modules in this folder.
 * There is intentionally NO backend, CMS or database: developers add,
 * change and remove content by editing these files (see /docs).
 */

export interface LocalizedText {
  en: string
  ar: string
}

export interface CharacterPart {
  /** Mesh name inside the GLB/procedural character (Character_* convention). */
  mesh: string
  /** Worksheet region id that feeds this part's color. */
  region: string
  /** Fallback color before scanning / when a region was left uncolored. */
  defaultColor: string
  label: LocalizedText
}

export type ProceduralAnimationId =
  | 'idle'
  | 'walk'
  | 'run'
  | 'jump'
  | 'wave'
  | 'dance'
  | 'celebrate'

export interface CharacterAnimation {
  id: ProceduralAnimationId
  label: LocalizedText
  loop: boolean
}

export interface CharacterConfig {
  id: string
  name: LocalizedText
  /** 'procedural' = built-in code-built character, 'gltf' = GLB/GLTF file. */
  source: 'procedural' | 'gltf'
  /** Only for source 'gltf'. Path under /public. */
  glbPath?: string
  category: string
  colorableParts: CharacterPart[]
  animations: CharacterAnimation[]
  environmentId: string
  thumbnail: string
}

export interface WorksheetConfig {
  id: string
  /** 8-bit code encoded in the printed ID strip (used by the scanner). */
  code: number
  title: LocalizedText
  description: LocalizedText
  category: string
  ageGroup: string
  characterId: string
  /** Region id on the worksheet -> Character_* mesh name. */
  regionMap: Record<string, string>
  printPath: string
  previewPath: string
  /** Bundled demo photo processed by the real pipeline (for try-it buttons). */
  samplePhoto?: string
  samplePhotoAlt?: string
}

export interface ActivityConfig {
  id: string
  title: LocalizedText
  description: LocalizedText
  category: string
  ageGroup: string
  worksheetId: string
  characterId: string
  environmentId: string
  gameId: string
  thumbnail: string
  published: boolean
}

export interface CategoryConfig {
  id: string
  title: LocalizedText
  icon: string
  /** Representative activity thumbnail (optional). */
  thumbnail?: string
}

export interface EnvironmentConfig {
  id: string
  name: LocalizedText
  skyColor: string
  groundColor: string
  fogColor: string
  fogDensity: number
  propSet: 'trees' | 'rocks' | 'stars' | 'bubbles' | 'flowers'
  groundRadius: number
}

export interface GameConfig {
  id: string
  title: LocalizedText
  description: LocalizedText
  type: 'adventure3d' | 'colormatch' | 'memory'
  environmentId?: string
  /** 'any' = use the child's customized character. */
  characterId: string | 'any'
  collectibles: number
  checkpoints: number
  published: boolean
  thumbnail?: string
}

export interface BookConfig {
  id: string
  title: LocalizedText
  description: LocalizedText
  pages: number
  ageGroup: string
  cover: string
  previews: string[]
  /** Set a price string to display it; leave undefined to hide. */
  price?: string
  published: boolean
}

export interface ServiceConfig {
  id: string
  title: LocalizedText
  description: LocalizedText
  icon: string
}

export interface ClientBrand {
  name: string
  shortName: string
  logoPath: string
  primary: string
  secondary: string
  accent: string
  background: string
  headline: LocalizedText
  tagline: LocalizedText
}

export interface ClientConfig {
  id: string
  brand: ClientBrand
  contact: {
    whatsappNumber: string
    email: string
    socials: { label: string; url: string }[]
  }
  pwa: {
    themeColor: string
  }
  featuredActivityIds: string[]
}

export interface NavItem {
  path: string
  labelKey: string
}
