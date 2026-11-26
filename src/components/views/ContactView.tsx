'use client'

import { useState } from 'react'
import { useI18n } from '@/lib/i18n'
import { platform } from '@/lib/config/platform'

/**
 * Backend-free contact: the form composes a mailto: draft and a WhatsApp
 * link. There is deliberately NO fake submission-success message - the
 * message only leaves the device through the user's own mail/WhatsApp app.
 */
export default function ContactView() {
  const { t, lang } = useI18n()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')

  const subject = encodeURIComponent(`[vortigate] ${name || 'Website message'}`)
  const body = encodeURIComponent(`${message}\n\n--\n${name}\n${email}`)

  return (
    <div className="max-w-3xl mx-auto px-4 py-10 w-full">
      <h1 className="text-3xl font-bold text-neutral-800">{t('contact.title')}</h1>
      <p className="text-neutral-500 mt-2">{t('contact.subtitle')}</p>

      <div className="brand-surface rounded-3xl p-6 mt-8 flex flex-col gap-4">
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-neutral-700">{t('contact.name')}</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="rounded-2xl border border-neutral-300 px-4 py-3 min-h-12 outline-none focus:border-[var(--brand-primary)]"
          />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-neutral-700">{t('contact.email')}</span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="rounded-2xl border border-neutral-300 px-4 py-3 min-h-12 outline-none focus:border-[var(--brand-primary)]"
          />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-neutral-700">{t('contact.message')}</span>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={5}
            className="rounded-2xl border border-neutral-300 px-4 py-3 outline-none focus:border-[var(--brand-primary)] resize-y"
          />
        </label>

        <a
          className="btn-brand px-6 py-3 min-h-12 inline-flex items-center justify-center"
          href={`mailto:${platform.contact.email}?subject=${subject}&body=${body}`}
        >
          {t('contact.send')}
        </a>
        <p className="text-xs text-neutral-400">{t('contact.sendNote')}</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mt-6">
        <a
          className="btn-outline-brand px-6 py-3 min-h-12 inline-flex items-center justify-center"
          href={`https://wa.me/${platform.contact.whatsappNumber}`}
          target="_blank"
          rel="noreferrer"
        >
          {t('contact.whatsapp')}
        </a>
        {platform.contact.socials.map((s) => (
          <a
            key={s.label}
            className="chip min-h-12"
            href={s.url}
            target="_blank"
            rel="noreferrer"
          >
            {s.label}
          </a>
        ))}
      </div>

      <p className="text-sm text-neutral-500 mt-8" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
        {platform.contact.email}
      </p>
    </div>
  )
}
