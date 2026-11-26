'use client'

import { useI18n } from '@/lib/i18n'
import { platform } from '@/lib/config/platform'
import { navigate } from '@/lib/router'

export default function AboutView() {
  const { t } = useI18n()
  return (
    <div className="max-w-3xl mx-auto px-4 py-10 w-full">
      <h1 className="text-3xl font-bold text-neutral-800">{t('about.title')}</h1>
      <div className="mt-6 space-y-4 text-neutral-600 leading-relaxed">
        <p>{t('about.p1')}</p>
        <p>{t('about.p2')}</p>
        <p>{t('about.p3')}</p>
      </div>

      <div className="brand-surface rounded-3xl p-6 mt-8">
        <h2 className="font-bold text-neutral-800">{t('about.privacyTitle')}</h2>
        <p className="text-sm text-neutral-500 mt-2 leading-relaxed">{t('about.privacyText')}</p>
      </div>

      <div className="flex gap-3 mt-8">
        <button className="btn-brand px-6 py-3 min-h-12" onClick={() => navigate('/explore')}>
          {t('home.ctaExplore')}
        </button>
        <button className="btn-outline-brand px-6 py-3 min-h-12" onClick={() => navigate('/contact')}>
          {t('common.contactUs')}
        </button>
      </div>

      <p className="text-xs text-neutral-400 mt-10">
        {platform.brand.name} - {platform.brand.tagline.en}
      </p>
    </div>
  )
}
