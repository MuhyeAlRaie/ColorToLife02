import type { MetadataRoute } from 'next'
import { getActiveClient } from '@/lib/config/clients'

/**
 * Web App Manifest. Generated at build time so each white-label client
 * build gets its own name, icons and theme color (see
 * docs/white-label-guide/README.md).
 */
export default function manifest(): MetadataRoute.Manifest {
  const client = getActiveClient()
  return {
    name: `${client.brand.name} - Color, 3D & AR`,
    short_name: client.brand.shortName,
    description: client.brand.tagline.en,
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: client.brand.background,
    theme_color: client.pwa.themeColor,
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }
}
