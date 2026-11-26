'use client'

import { useEffect, useState } from 'react'
import { useI18n } from '@/lib/i18n'
import { mainNav } from '@/lib/config/books'
import { platform } from '@/lib/config/platform'
import { useRoute, navigate, assetPath } from '@/lib/router'
import type { DictKey } from '@/lib/i18n'

const LABELS: Record<string, DictKey> = {
  'nav.home': 'nav.home',
  'nav.explore': 'nav.explore',
  'nav.worksheets': 'nav.worksheets',
  'nav.scan': 'nav.scan',
  'nav.games': 'nav.games',
  'nav.books': 'nav.books',
  'nav.services': 'nav.services',
}

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: string }>
}

export default function Header() {
  const { t, lang, setLang } = useI18n()
  const route = useRoute()
  const [open, setOpen] = useState(false)
  const [installEvent, setInstallEvent] = useState<BeforeInstallPromptEvent | null>(null)
  const [isIOS, setIsIOS] = useState(false)

  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault()
      setInstallEvent(e as BeforeInstallPromptEvent)
    }
    window.addEventListener('beforeinstallprompt', onPrompt)
    const id = window.setTimeout(() => {
      setIsIOS(
        /iphone|ipad|ipod/i.test(navigator.userAgent) &&
          !(window as unknown as { navigator?: { standalone?: boolean } }).navigator?.standalone
      )
    }, 0)
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt)
      window.clearTimeout(id)
    }
  }, [])

  const [prevPath, setPrevPath] = useState(route.path)
  if (prevPath !== route.path) {
    setPrevPath(route.path)
    setOpen(false)
  }

  const go = (path: string) => navigate(path)

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-neutral-200">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
        <button
          className="flex items-center gap-2.5 min-h-11"
          onClick={() => go('/')}
          aria-label={platform.brand.name}
        >
          <img
            src={assetPath(platform.brand.logoPath)}
            alt={`${platform.brand.name} logo`}
            className="w-9 h-9 rounded-xl"
          />
          <span className="font-bold text-lg brand-text tracking-tight">
            {platform.brand.name}
          </span>
        </button>

        <nav className="hidden lg:flex items-center gap-1" aria-label="Main">
          {mainNav.map((item) => {
            const active = route.path === item.path
            return (
              <button
                key={item.path}
                onClick={() => go(item.path)}
                data-active={active}
                className={`px-3.5 py-2 rounded-full text-sm font-medium transition-colors min-h-11 ${
                  active
                    ? 'bg-[var(--brand-primary)] text-white'
                    : 'text-neutral-600 hover:bg-neutral-100'
                }`}
              >
                {t(LABELS[item.labelKey])}
              </button>
            )
          })}
        </nav>

        <div className="flex items-center gap-2">
          {(installEvent || isIOS) && (
            <button
              className="hidden sm:inline-flex btn-outline-brand px-3 py-1.5 text-sm min-h-11 items-center"
              onClick={() => {
                if (installEvent) installEvent.prompt()
                else if (isIOS) alert(t('pwa.iosInstall'))
              }}
            >
              {t('nav.installApp')}
            </button>
          )}
          <button
            className="chip text-sm"
            onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
            aria-label="Switch language"
          >
            {t('common.language')}
          </button>
          <button
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-full border border-neutral-200"
            onClick={() => setOpen((o) => !o)}
            aria-label={t('nav.menu')}
            aria-expanded={open}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              {open ? (
                <path d="M18 6L6 18M6 6l12 12" />
              ) : (
                <path d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {open && (
        <nav
          className="lg:hidden border-t border-neutral-200 bg-white px-4 py-3 grid grid-cols-2 gap-1"
          aria-label="Mobile"
        >
          {[...mainNav, { path: '/how-it-works', labelKey: 'nav.howit' }, { path: '/about', labelKey: 'nav.about' }, { path: '/contact', labelKey: 'nav.contact' }].map((item) => {
            const active = route.path === item.path
            return (
              <button
                key={item.path}
                onClick={() => go(item.path)}
                className={`text-left px-4 py-3 rounded-xl text-sm font-medium min-h-11 ${
                  active ? 'bg-[var(--brand-primary)] text-white' : 'text-neutral-700 hover:bg-neutral-100'
                }`}
              >
                {t(LABELS[item.labelKey] ?? (item.labelKey as DictKey))}
              </button>
            )
          })}
        </nav>
      )}
    </header>
  )
}
