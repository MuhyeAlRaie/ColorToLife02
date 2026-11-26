import type { BookConfig, NavItem, ServiceConfig } from './types'

/**
 * Physical coloring books. Orders are handled through WhatsApp only:
 * the order message is prefilled with the book title and quantity.
 * Set `price` to display it on the card; omit it to hide the price.
 */
export const books: BookConfig[] = [
  {
    id: 'book-friends',
    title: { en: 'My First Friends', ar: 'أصدقائي الأوائل' },
    description: {
      en: 'Twenty friendly characters to color, scan and bring to life.',
      ar: 'عشرون شخصية لطيفة للتلوين والمسح وإحيائها على الشاشة.',
    },
    pages: 20,
    ageGroup: '4-8',
    cover: '/assets/books/book-friends-cover.png',
    previews: [
      '/assets/thumbnails/activity-dinosaur-001.png',
      '/assets/thumbnails/activity-cat-001.png',
      '/assets/thumbnails/activity-fish-001.png',
    ],
    published: true,
  },
  {
    id: 'book-dino-space',
    title: { en: 'Dino & Space World', ar: 'عالم الديناصورات والفضاء' },
    description: {
      en: 'Dinosaurs, rockets and planets - 24 pages of interactive coloring.',
      ar: 'ديناصورات وصواريخ وكواكب - 24 صفحة من التلوين التفاعلي.',
    },
    pages: 24,
    ageGroup: '5-9',
    cover: '/assets/books/book-dino-space-cover.png',
    previews: [
      '/assets/thumbnails/activity-rocket-001.png',
      '/assets/thumbnails/activity-dinosaur-001.png',
    ],
    published: true,
  },
]

export function getBook(id: string): BookConfig | undefined {
  return books.find((b) => b.id === id)
}

/**
 * Vortigate commercial services (Services & Solutions page).
 * Clearly separate from the free public platform.
 */
export const services: ServiceConfig[] = [
  {
    id: 'custom-platforms',
    title: { en: 'Custom Educational Platforms', ar: 'منصات تعليمية مخصصة' },
    description: {
      en: 'A complete interactive platform tailored to your institution.',
      ar: 'منصة تفاعلية متكاملة مصممة خصيصاً لمؤسستك.',
    },
    icon: 'School',
  },
  {
    id: 'white-label',
    title: { en: 'White Label Platforms', ar: 'منصات بعلامة تجارية بيضاء' },
    description: {
      en: 'Your brand, your content, our interactive platform core.',
      ar: 'علامتكم التجارية ومحتواكم، مع نواة المنصة التفاعلية لدينا.',
    },
    icon: 'Layers',
  },
  {
    id: 'custom-characters',
    title: { en: 'Custom 3D Characters', ar: 'شخصيات ثلاثية الأبعاد مخصصة' },
    description: {
      en: 'Original characters designed and prepared for the platform.',
      ar: 'شخصيات أصلية مصممة ومجهزة للعمل داخل المنصة.',
    },
    icon: 'Cat',
  },
  {
    id: 'animations',
    title: { en: '3D Animations', ar: 'رسوم متحركة ثلاثية الأبعاد' },
    description: {
      en: 'Idle, walk, dance, celebrate and custom animation sets.',
      ar: 'حركات استرخاء ومشي ورقص واحتفال وأطقم مخصصة.',
    },
    icon: 'PlayCircle',
  },
  {
    id: 'worksheets',
    title: { en: 'Custom Coloring Worksheets', ar: 'أوراق تلوين مخصصة' },
    description: {
      en: 'Printable worksheets prepared for scanning and color mapping.',
      ar: 'أوراق قابلة للطباعة ومجهزة للمسح ورسم خرائط الألوان.',
    },
    icon: 'Palette',
  },
  {
    id: 'educational-games',
    title: { en: 'Educational Games', ar: 'ألعاب تعليمية' },
    description: {
      en: 'Games built around your characters and learning goals.',
      ar: 'ألعاب مبنية حول شخصياتك وأهدافك التعليمية.',
    },
    icon: 'Gamepad2',
  },
  {
    id: 'ar-experiences',
    title: { en: 'AR Experiences', ar: 'تجارب الواقع المعزز' },
    description: {
      en: 'Characters and learning objects placed in the real world.',
      ar: 'شخصيات ومجسّمات تعليمية تظهر في العالم الحقيقي.',
    },
    icon: 'ScanLine',
  },
  {
    id: 'interactive-3d',
    title: { en: 'Interactive 3D Environments', ar: 'بيئات ثلاثية الأبعاد تفاعلية' },
    description: {
      en: 'Worlds where children explore, play and learn.',
      ar: 'عوالم يستكشف فيها الأطفال ويلعبون ويتعلمون.',
    },
    icon: 'Globe2',
  },
  {
    id: 'learning-stations',
    title: { en: 'Interactive Learning Stations', ar: 'محطات تعلم تفاعلية' },
    description: {
      en: 'Touch stations for schools, museums and activity centers.',
      ar: 'محطات لمس للمدارس والمتاحف ومراكز الأنشطة.',
    },
    icon: 'MonitorSmartphone',
  },
  {
    id: 'events',
    title: { en: 'Exhibition & Event Experiences', ar: 'تجارب المعارض والفعاليات' },
    description: {
      en: 'Crowd-friendly interactive experiences for events.',
      ar: 'تجارب تفاعلية جاذبة للجمهور في الفعاليات.',
    },
    icon: 'PartyPopper',
  },
  {
    id: 'hardware',
    title: { en: 'Hardware Setup & Installation', ar: 'تجهيز وتركيب الأجهزة' },
    description: {
      en: 'Screens, tablets and stations installed and configured.',
      ar: 'شاشات وأجهزة لوحية ومحطات تُركّب وتُضبط جاهزة.',
    },
    icon: 'Wrench',
  },
  {
    id: 'support',
    title: { en: 'Training, Maintenance & Support', ar: 'تدريب وصيانة ودعم' },
    description: {
      en: 'Team training and ongoing technical support plans.',
      ar: 'تدريب الفرق وخطط دعم فني مستمرة.',
    },
    icon: 'LifeBuoy',
  },
]

/** Main navigation. Hash-based routes (SPA) work on GitHub Pages subpaths. */
export const mainNav: NavItem[] = [
  { path: '/', labelKey: 'nav.home' },
  { path: '/explore', labelKey: 'nav.explore' },
  { path: '/worksheets', labelKey: 'nav.worksheets' },
  { path: '/scan', labelKey: 'nav.scan' },
  { path: '/games', labelKey: 'nav.games' },
  { path: '/books', labelKey: 'nav.books' },
  { path: '/services', labelKey: 'nav.services' },
]

export const footerNav: NavItem[] = [
  ...mainNav,
  { path: '/how-it-works', labelKey: 'nav.howit' },
  { path: '/about', labelKey: 'nav.about' },
  { path: '/contact', labelKey: 'nav.contact' },
]
