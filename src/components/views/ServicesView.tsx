'use client'

import { useI18n } from '@/lib/i18n'
import { services } from '@/lib/config/books'
import { platform } from '@/lib/config/platform'

const ICONS: Record<string, string> = {
  School: 'M12 3 1 9l11 6 9-4.91V17h2V9M5 13.18v4L12 21l7-3.82v-4L12 17z',
  Layers: 'm12 2 10 5-10 5L2 7zM2 12l10 5 10-5M2 17l10 5 10-5',
  Cat: 'M12 8c-3 0-5 2-5 6 0 3 2 6 5 6s5-3 5-6c0-4-2-6-5-6zM7 10 4 5l4 1M17 10l3-5-4 1',
  PlayCircle: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM10 8l6 4-6 4z',
  Palette: 'M12 22a10 10 0 1 1 10-10c0 4-3 4-6 4h-2a2 2 0 0 0-2 2c0 1 1 1 1 2s-1 2-1 2zM7.5 10.5h.01M11 7h.01M15 8h.01',
  Gamepad2: 'M6 12h4m-2-2v4M14 11h.01M17 13h.01M17.32 5H6.68a4 4 0 0 0-3.978 3.59c-.006.052-.01.101-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258-.007-.05-.011-.1-.017-.151A4 4 0 0 0 17.32 5z',
  ScanLine: 'M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2M7 12h10',
  Globe2: 'M21.54 15H17a2 2 0 0 0-2 2v4.54M7 3.34V5a3 3 0 0 0 3 3a2 2 0 0 1 2 2c0 1.1.9 2 2 2a2 2 0 0 0 2-2c0-1.1.9-2 2-2h3.17M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z',
  MonitorSmartphone: 'M3 5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM12 17v4M8 21h8M17 17v4M17 21h4v-4',
  PartyPopper: 'M5.8 11.3 2 22l10.7-3.79M4 3h.01M22 8h.01M15 2h.01M22 20h.01m-6.5-9.5-1.2 1.2M6.3 8.2l1.2 1.2M9.3 4.7l1.2 1.2m2.5 8.9 1.2 1.2M5.8 11.3 15.7 21.2',
  Wrench: 'M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z',
  LifeBuoy: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM4.93 4.93l4.24 4.24m5.65 5.65 4.24 4.24M19.07 4.93l-4.24 4.24m-5.66 5.66-4.24 4.24',
}

export default function ServicesView() {
  const { t, lang } = useI18n()
  return (
    <div className="max-w-6xl mx-auto px-4 py-10 w-full">
      <h1 className="text-3xl font-bold text-neutral-800">{t('services.title')}</h1>
      <p className="text-neutral-500 mt-2">{t('services.subtitle')}</p>

      <div className="grid sm:grid-cols-2 gap-4 mt-8">
        <div className="rounded-3xl bg-[color-mix(in_srgb,var(--brand-secondary)_12%,transparent)] p-5">
          <p className="text-sm font-medium text-[var(--brand-secondary)]">{t('services.freeBanner')}</p>
        </div>
        <div className="rounded-3xl bg-[color-mix(in_srgb,var(--brand-primary)_10%,transparent)] p-5">
          <p className="text-sm font-medium text-[var(--brand-primary)]">{t('services.paidBanner')}</p>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-8">
        {services.map((s) => (
          <div key={s.id} className="brand-surface rounded-3xl p-6">
            <svg
              width="30"
              height="30"
              viewBox="0 0 24 24"
              fill="none"
              stroke="var(--brand-primary)"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <path d={ICONS[s.icon] ?? ICONS.Layers} />
            </svg>
            <h2 className="font-bold text-neutral-800 mt-3">{s.title[lang]}</h2>
            <p className="text-sm text-neutral-500 mt-2">{s.description[lang]}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row gap-3 justify-center mt-10">
        <a
          className="btn-brand px-6 py-3 min-h-12 inline-flex items-center justify-center"
          href={`https://wa.me/${platform.contact.whatsappNumber}`}
          target="_blank"
          rel="noreferrer"
        >
          {t('services.cta')}
        </a>
        <a
          className="btn-outline-brand px-6 py-3 min-h-12 inline-flex items-center justify-center"
          href={`mailto:${platform.contact.email}`}
        >
          {t('services.ctaEmail')}
        </a>
      </div>
    </div>
  )
}
