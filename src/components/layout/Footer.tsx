'use client'

import { useI18n } from '@/lib/i18n'
import { footerNav } from '@/lib/config/books'
import { platform } from '@/lib/config/platform'
import { navigate } from '@/lib/router'
import type { DictKey } from '@/lib/i18n'

const LABELS: Record<string, DictKey> = {
  'nav.home': 'nav.home',
  'nav.explore': 'nav.explore',
  'nav.worksheets': 'nav.worksheets',
  'nav.scan': 'nav.scan',
  'nav.games': 'nav.games',
  'nav.books': 'nav.books',
  'nav.services': 'nav.services',
  'nav.howit': 'nav.howit',
  'nav.about': 'nav.about',
  'nav.contact': 'nav.contact',
}

export default function Footer() {
  const { t } = useI18n()
  return (
    <footer className="mt-auto bg-white border-t border-neutral-200 safe-bottom">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex flex-wrap gap-2 justify-center">
          {footerNav.map((item) => (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className="text-sm text-neutral-600 hover:text-[var(--brand-primary)] px-3 py-2 min-h-11"
            >
              {t(LABELS[item.labelKey])}
            </button>
          ))}
        </div>
        <div className="mt-6 text-center space-y-1.5">
          <p className="text-xs text-neutral-500">{t('footer.freeNote')}</p>
          <p className="text-xs text-neutral-500">{t('footer.rights')}</p>
          <p className="text-[11px] text-neutral-400">{t('footer.docs')}</p>
        </div>
      </div>
    </footer>
  )
}
