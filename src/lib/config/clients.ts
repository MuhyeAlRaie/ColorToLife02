import type { ClientConfig } from './types'

/**
 * White-label client configurations.
 *
 * The ACTIVE client is selected with the NEXT_PUBLIC_CLIENT_ID environment
 * variable at build time, e.g.:
 *
 *   NEXT_PUBLIC_CLIENT_ID=client-a npm run build
 *
 * Everything under /config/clients is customer-specific. The shared platform
 * core never needs to change between clients (see /docs/white-label-guide).
 */

export const vortigate: ClientConfig = {
  id: 'vortigate',
  brand: {
    name: 'Vortigate',
    shortName: 'Vortigate',
    logoPath: '/assets/branding/logo.png',
    primary: '#F4511E',
    secondary: '#00897B',
    accent: '#FFB300',
    background: '#FFF8F0',
    headline: {
      en: 'Color It. Bring It to Life. Play With It.',
      ar: 'لوّنها، شاهدها تتحرك، والعب معها.',
    },
    tagline: {
      en: 'Free interactive coloring, 3D and AR experiences for children.',
      ar: 'تجارب تلوين تفاعلية وثلاثية الأبعاد وواقع معزز مجانية للأطفال.',
    },
  },
  contact: {
    // NOTE: placeholder values - replace with the real business details.
    whatsappNumber: '962790000000',
    email: 'hello@vortigate.example',
    socials: [
      { label: 'Facebook', url: 'https://facebook.com/vortigate' },
      { label: 'Instagram', url: 'https://instagram.com/vortigate' },
    ],
  },
  pwa: {
    themeColor: '#F4511E',
  },
  featuredActivityIds: ['dinosaur-adventure', 'star-rocket', 'bubbles-the-fish'],
}

export const clientA: ClientConfig = {
  id: 'client-a',
  brand: {
    name: 'Bright Start Kids',
    shortName: 'BrightStart',
    logoPath: '/assets/branding/logo.png',
    primary: '#6A1B9A',
    secondary: '#00897B',
    accent: '#FFB300',
    background: '#F7F2FB',
    headline: {
      en: 'Color It. Bring It to Life. Play With It.',
      ar: 'لوّنها، شاهدها تتحرك، والعب معها.',
    },
    tagline: {
      en: 'Bright Start Kids interactive learning experiences.',
      ar: 'تجارب تعليمية تفاعلية من Bright Start Kids.',
    },
  },
  contact: {
    whatsappNumber: '962790000001',
    email: 'info@brightstart.example',
    socials: [],
  },
  pwa: {
    themeColor: '#6A1B9A',
  },
  featuredActivityIds: ['dinosaur-adventure'],
}

export const clients: Record<string, ClientConfig> = {
  vortigate,
  'client-a': clientA,
}

export function getActiveClient(): ClientConfig {
  const id = process.env.NEXT_PUBLIC_CLIENT_ID || 'vortigate'
  return clients[id] || vortigate
}
