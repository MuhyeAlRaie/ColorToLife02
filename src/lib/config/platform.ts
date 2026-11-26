import { getActiveClient, vortigate } from './clients'
import type { ClientConfig } from './types'

/**
 * Platform-wide configuration. Client-specific branding/contact comes from
 * the active white-label client configuration (/src/lib/config/clients.ts).
 */

const client: ClientConfig = getActiveClient()

export const platform = {
  clientId: client.id,
  brand: client.brand,
  contact: client.contact,
  pwa: client.pwa,
  featuredActivityIds: client.featuredActivityIds,
  /** Free public platform messaging. */
  freePlatformNote: {
    en: 'The platform is completely free. No accounts, no subscriptions.',
    ar: 'المنصة مجانية تماماً. بدون حسابات وبدون اشتراكات.',
  },
  /** Runtime asset base path (GitHub Pages subpath support). */
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || '',
}

export default platform
