import type { GameConfig } from './types'

/**
 * Game catalog.
 *
 * type 'adventure3d' -> full 3D gameplay engine (src/lib/engines/game-engine.ts)
 * type 'colormatch' / 'memory' -> lightweight educational mini-games.
 *
 * Entries with published:false are documented templates that show developers
 * how future games are registered (docs/content-management/adding-game.md).
 */
export const games: GameConfig[] = [
  {
    id: 'my-character-adventure',
    title: { en: 'My Character Adventure', ar: 'مغامرة شخصيتي' },
    description: {
      en: 'Run, jump and collect stars with the very character you colored.',
      ar: 'اجرِ واقفز واجمع النجوم مع الشخصية التي لوّنتها بنفسك.',
    },
    type: 'adventure3d',
    environmentId: 'meadow-adventure',
    characterId: 'any',
    collectibles: 10,
    checkpoints: 3,
    published: true,
    thumbnail: '/assets/thumbnails/activity-dinosaur-001.png',
  },
  {
    id: 'color-match',
    title: { en: 'Color Matching', ar: 'مطابقة الألوان' },
    description: {
      en: 'Tap the matching color as fast as you can.',
      ar: 'اضغط على اللون المطابق بأسرع ما تستطيع.',
    },
    type: 'colormatch',
    characterId: 'any',
    collectibles: 0,
    checkpoints: 0,
    published: true,
    thumbnail: '/assets/thumbnails/activity-butterfly-001.png',
  },
  {
    id: 'memory-game',
    title: { en: 'Memory Game', ar: 'لعبة الذاكرة' },
    description: {
      en: 'Flip the cards and find every matching pair.',
      ar: 'اقلب البطاقات وابحث عن كل زوج متطابق.',
    },
    type: 'memory',
    characterId: 'any',
    collectibles: 0,
    checkpoints: 0,
    published: true,
    thumbnail: '/assets/thumbnails/activity-cat-001.png',
  },
  // ---- registered templates for future games (not shown on the site) ----
  {
    id: 'animal-discovery',
    title: { en: 'Animal Discovery (template)', ar: 'اكتشاف الحيوانات (قالب)' },
    description: { en: 'Template registration for a future game.', ar: 'قالب لتسجيل لعبة قادمة.' },
    type: 'adventure3d',
    environmentId: 'sunny-garden',
    characterId: 'any',
    collectibles: 8,
    checkpoints: 2,
    published: false,
  },
  {
    id: 'shape-matching',
    title: { en: 'Shape Matching (template)', ar: 'مطابقة الأشكال (قالب)' },
    description: { en: 'Template registration for a future game.', ar: 'قالب لتسجيل لعبة قادمة.' },
    type: 'memory',
    characterId: 'any',
    collectibles: 0,
    checkpoints: 0,
    published: false,
  },
  {
    id: 'alphabet-adventure',
    title: { en: 'Alphabet Adventure (template)', ar: 'مغامرة الحروف (قالب)' },
    description: { en: 'Template registration for a future game.', ar: 'قالب لتسجيل لعبة قادمة.' },
    type: 'adventure3d',
    environmentId: 'sunny-garden',
    characterId: 'any',
    collectibles: 26,
    checkpoints: 4,
    published: false,
  },
  {
    id: 'number-quest',
    title: { en: 'Number Quest (template)', ar: 'رحلة الأرقام (قالب)' },
    description: { en: 'Template registration for a future game.', ar: 'قالب لتسجيل لعبة قادمة.' },
    type: 'adventure3d',
    environmentId: 'space-zone',
    characterId: 'any',
    collectibles: 10,
    checkpoints: 3,
    published: false,
  },
  {
    id: 'treasure-hunt',
    title: { en: 'Treasure Hunt (template)', ar: 'البحث عن الكنز (قالب)' },
    description: { en: 'Template registration for a future game.', ar: 'قالب لتسجيل لعبة قادمة.' },
    type: 'adventure3d',
    environmentId: 'underwater-cove',
    characterId: 'any',
    collectibles: 12,
    checkpoints: 4,
    published: false,
  },
  {
    id: 'obstacle-adventure',
    title: { en: 'Obstacle Adventure (template)', ar: 'مغامرة العقبات (قالب)' },
    description: { en: 'Template registration for a future game.', ar: 'قالب لتسجيل لعبة قادمة.' },
    type: 'adventure3d',
    environmentId: 'meadow-adventure',
    characterId: 'any',
    collectibles: 6,
    checkpoints: 3,
    published: false,
  },
  {
    id: 'space-explorer',
    title: { en: 'Space Explorer (template)', ar: 'مستكشف الفضاء (قالب)' },
    description: { en: 'Template registration for a future game.', ar: 'قالب لتسجيل لعبة قادمة.' },
    type: 'adventure3d',
    environmentId: 'space-zone',
    characterId: 'any',
    collectibles: 15,
    checkpoints: 5,
    published: false,
  },
  {
    id: 'ar-learning',
    title: { en: 'AR Learning (template)', ar: 'التعلم بالواقع المعزز (قالب)' },
    description: { en: 'Template registration for a future game.', ar: 'قالب لتسجيل لعبة قادمة.' },
    type: 'colormatch',
    characterId: 'any',
    collectibles: 0,
    checkpoints: 0,
    published: false,
  },
]

export function getGame(id: string): GameConfig | undefined {
  return games.find((g) => g.id === id)
}

export function publishedGames(): GameConfig[] {
  return games.filter((g) => g.published)
}
