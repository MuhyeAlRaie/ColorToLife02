import AppRoot from '@/components/AppRoot'

/**
 * Single public entry. The platform is a hash-routed SPA (works perfectly
 * on GitHub Pages subpaths). All views are rendered client-side; heavy
 * 3D/AR/game engines are code-split and only downloaded when used.
 */
export default function Page() {
  return <AppRoot />
}
