'use client'

import { useSyncExternalStore } from 'react'

/**
 * Hash-based router. Hash routes work on GitHub Pages subpaths with zero
 * server configuration and no refresh-404 problems (#/scan?sheet=...).
 *
 * Implemented with useSyncExternalStore so server rendering (which cannot
 * read the URL hash) hydrates cleanly without mismatches.
 */

export interface Route {
  path: string
  params: URLSearchParams
}

const SERVER_ROUTE: Route = { path: '/', params: new URLSearchParams() }

export function parseHash(): Route {
  const raw = typeof window === 'undefined' ? '' : window.location.hash.replace(/^#/, '')
  const [pathPart, queryPart] = raw.split('?')
  const path = pathPart && pathPart !== '/' ? pathPart.replace(/\/+$/, '') : '/'
  return { path, params: new URLSearchParams(queryPart || '') }
}

let cachedSnapshot: Route | null = null

function subscribe(onChange: () => void) {
  const handler = () => {
    cachedSnapshot = parseHash()
    onChange()
    window.scrollTo({ top: 0 })
  }
  window.addEventListener('hashchange', handler)
  return () => window.removeEventListener('hashchange', handler)
}

function getSnapshot(): Route {
  if (!cachedSnapshot) cachedSnapshot = parseHash()
  return cachedSnapshot
}

function getServerSnapshot(): Route {
  return SERVER_ROUTE
}

export function useRoute(): Route {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}

export function navigate(path: string) {
  if (typeof window === 'undefined') return
  window.location.hash = path
}

export function assetPath(path: string): string {
  const base = process.env.NEXT_PUBLIC_BASE_PATH || ''
  return `${base}${path}`
}
