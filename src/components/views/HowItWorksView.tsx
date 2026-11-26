'use client'

import { useI18n } from '@/lib/i18n'
import { navigate, assetPath } from '@/lib/router'

const STEPS = [
  { title: 'howit.step1', text: 'howit.step1Text', img: '/assets/thumbnails/activity-butterfly-001.png' },
  { title: 'howit.step2', text: 'howit.step2Text', img: '/assets/worksheets/nature/butterfly-001-preview.png' },
  { title: 'howit.step3', text: 'howit.step3Text', img: '/assets/worksheets/samples/dinosaur-001-photo.jpg' },
  { title: 'howit.step4', text: 'howit.step4Text', img: '/assets/thumbnails/activity-dinosaur-001.png' },
  { title: 'howit.step5', text: 'howit.step5Text', img: '/assets/thumbnails/activity-rocket-001.png' },
  { title: 'howit.step6', text: 'howit.step6Text', img: '/assets/thumbnails/activity-cat-001.png' },
] as const

export default function HowItWorksView() {
  const { t } = useI18n()
  return (
    <div className="max-w-5xl mx-auto px-4 py-10 w-full">
      <h1 className="text-3xl font-bold text-neutral-800">{t('howit.title')}</h1>
      <p className="text-neutral-500 mt-2">{t('howit.subtitle')}</p>

      <ol className="mt-10 space-y-6">
        {STEPS.map((s, i) => (
          <li key={s.title} className="brand-surface rounded-3xl overflow-hidden grid sm:grid-cols-[220px_1fr] gap-0">
            <img
              src={assetPath(s.img)}
              alt=""
              className="w-full h-48 sm:h-full object-cover"
              loading="lazy"
            />
            <div className="p-6">
              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-full bg-[var(--brand-primary)] text-white font-bold flex items-center justify-center shrink-0">
                  {i + 1}
                </span>
                <h2 className="font-bold text-lg text-neutral-800">{t(s.title)}</h2>
              </div>
              <p className="text-neutral-600 mt-3 leading-relaxed">{t(s.text)}</p>
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-8 brand-surface rounded-3xl p-6 text-sm text-neutral-600 leading-relaxed">
        {t('howit.note')}
      </div>

      <div className="flex flex-wrap gap-3 justify-center mt-8">
        <button className="btn-brand px-6 py-3 min-h-12" onClick={() => navigate('/worksheets')}>
          {t('nav.worksheets')}
        </button>
        <button className="btn-outline-brand px-6 py-3 min-h-12" onClick={() => navigate('/scan')}>
          {t('common.startScanning')}
        </button>
      </div>
    </div>
  )
}
