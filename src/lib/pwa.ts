'use client'

/**
 * PWA registration + update notifications.
 * The service worker caches the app shell and static assets with a
 * versioned cache and serves an offline fallback for navigations.
 */

let registered = false

export function registerServiceWorker(onUpdate: () => void) {
  if (registered || typeof window === 'undefined') return
  if (!('serviceWorker' in navigator)) return
  // Only register on https or localhost (camera/PWA requirement)
  const isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
  if (window.location.protocol !== 'https:' && !isLocal) return

  registered = true
  const base = process.env.NEXT_PUBLIC_BASE_PATH || ''
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register(`${base}/sw.js`, { scope: `${base}/` })
      .then((reg) => {
        reg.addEventListener('updatefound', () => {
          const sw = reg.installing
          if (!sw) return
          sw.addEventListener('statechange', () => {
            if (sw.state === 'installed' && navigator.serviceWorker.controller) {
              onUpdate()
            }
          })
        })
      })
      .catch(() => undefined)
  })
}

export function applyUpdate() {
  if (typeof navigator === 'undefined') return
  navigator.serviceWorker?.getRegistrations?.().then((regs) => {
    regs.forEach((r) => {
      const sw = r.waiting || r.installing
      sw?.postMessage({ type: 'SKIP_WAITING' })
    })
    setTimeout(() => window.location.reload(), 300)
  })
}

/** Print a worksheet image through a hidden iframe. */
export function printImage(url: string, title: string) {
  const iframe = document.createElement('iframe')
  iframe.style.position = 'fixed'
  iframe.style.right = '0'
  iframe.style.bottom = '0'
  iframe.style.width = '0'
  iframe.style.height = '0'
  iframe.style.border = '0'
  document.body.appendChild(iframe)
  const doc = iframe.contentWindow!.document
  doc.open()
  doc.write(
    `<html><head><title>${title}</title><style>@page{margin:0}body{margin:0}img{width:100vw;height:auto}</style></head><body><img src="${url}" onload="window.focus();window.print()"/></body></html>`
  )
  doc.close()
  setTimeout(() => iframe.remove(), 60000)
}
