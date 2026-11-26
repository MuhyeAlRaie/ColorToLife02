import type { ActivityConfig } from './types'

/**
 * Activity catalog - the central registry connecting worksheets, characters,
 * environments and games. Set published:false for work-in-progress templates.
 */
export const activities: ActivityConfig[] = [
  {
    id: 'dinosaur-adventure',
    title: { en: 'Dinosaur Adventure', ar: 'مغامرة الديناصور' },
    description: {
      en: 'Color Rexy, then play the adventure game with your own dinosaur.',
      ar: 'لوّن ريكسـي ثم العب لعبة المغامرة مع الديناصور الذي لوّنته بنفسك.',
    },
    category: 'dinosaurs',
    ageGroup: '4-8',
    worksheetId: 'dinosaur-001',
    characterId: 'dinosaur-main',
    environmentId: 'dinosaur-world',
    gameId: 'my-character-adventure',
    thumbnail: '/assets/thumbnails/activity-dinosaur-001.png',
    published: true,
  },
  {
    id: 'milo-the-cat',
    title: { en: 'Meet Milo the Cat', ar: 'تعرّف على القط ميلو' },
    description: {
      en: 'Color Milo and watch him wave, dance and play in the garden.',
      ar: 'لوّن ميلو وشاهده يلوّي ويرقص ويلعب في الحديقة.',
    },
    category: 'animals',
    ageGroup: '3-7',
    worksheetId: 'cat-001',
    characterId: 'cat-main',
    environmentId: 'sunny-garden',
    gameId: 'my-character-adventure',
    thumbnail: '/assets/thumbnails/activity-cat-001.png',
    published: true,
  },
  {
    id: 'star-rocket',
    title: { en: 'Star Rocket Launch', ar: 'إطلاق صاروخ النجوم' },
    description: {
      en: 'Design your rocket, see it in AR and fly it among the stars.',
      ar: 'صمّم صاروخك، شاهده في الواقع المعزز وطيّر بين النجوم.',
    },
    category: 'space',
    ageGroup: '4-9',
    worksheetId: 'rocket-001',
    characterId: 'rocket-main',
    environmentId: 'space-zone',
    gameId: 'my-character-adventure',
    thumbnail: '/assets/thumbnails/activity-rocket-001.png',
    published: true,
  },
  {
    id: 'bubbles-the-fish',
    title: { en: 'Bubbles the Fish', ar: 'السمكة فقاعات' },
    description: {
      en: 'Bring Bubbles to life and explore the underwater cove.',
      ar: 'أحيِ فقاعات واستكشف الخليج تحت الماء.',
    },
    category: 'marine-life',
    ageGroup: '3-7',
    worksheetId: 'fish-001',
    characterId: 'fish-main',
    environmentId: 'underwater-cove',
    gameId: 'my-character-adventure',
    thumbnail: '/assets/thumbnails/activity-fish-001.png',
    published: true,
  },
  {
    id: 'flutters-the-butterfly',
    title: { en: 'Flutters the Butterfly', ar: 'الفراشة فلترز' },
    description: {
      en: 'Color the wings and let Flutters dance in the sunny garden.',
      ar: 'لوّن الأجنحة ودع فلترز ترقص في الحديقة المشمسة.',
    },
    category: 'nature',
    ageGroup: '3-7',
    worksheetId: 'butterfly-001',
    characterId: 'butterfly-main',
    environmentId: 'sunny-garden',
    gameId: 'my-character-adventure',
    thumbnail: '/assets/thumbnails/activity-butterfly-001.png',
    published: true,
  },
  {
    // Template entry for a future activity (not shown on the site).
    id: 'alphabet-letters-template',
    title: { en: 'Alphabet Letters (template)', ar: 'حروف الأبجدية (قالب)' },
    description: {
      en: 'Example registration for an upcoming educational activity.',
      ar: 'مثال لتسجيل نشاط تعليمي قادم.',
    },
    category: 'alphabet',
    ageGroup: '4-6',
    worksheetId: 'dinosaur-001',
    characterId: 'dinosaur-main',
    environmentId: 'sunny-garden',
    gameId: 'alphabet-adventure',
    thumbnail: '/assets/thumbnails/activity-dinosaur-001.png',
    published: false,
  },
]

export function getActivity(id: string): ActivityConfig | undefined {
  return activities.find((a) => a.id === id)
}

export function publishedActivities(): ActivityConfig[] {
  return activities.filter((a) => a.published)
}
