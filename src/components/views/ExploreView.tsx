'use client'

import { useMemo, useState } from 'react'
import { useI18n } from '@/lib/i18n'
import { categories } from '@/lib/config/categories'
import { publishedActivities } from '@/lib/config/activities'
import { ActivityCard } from './cards'

export default function ExploreView() {
  const { t, lang } = useI18n()
  const [category, setCategory] = useState<string | null>(null)
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return publishedActivities().filter((a) => {
      if (category && a.category !== category) return false
      if (!q) return true
      return (
        a.title.en.toLowerCase().includes(q) ||
        a.title.ar.toLowerCase().includes(q) ||
        a.description.en.toLowerCase().includes(q) ||
        a.description.ar.toLowerCase().includes(q)
      )
    })
  }, [category, query])

  return (
    <div className="max-w-6xl mx-auto px-4 py-10 w-full">
      <h1 className="text-3xl font-bold text-neutral-800">{t('explore.title')}</h1>
      <p className="text-neutral-500 mt-2">{t('explore.subtitle')}</p>

      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={t('explore.search')}
        className="mt-6 w-full max-w-md rounded-full border border-neutral-300 bg-white px-5 py-3 text-sm min-h-12 outline-none focus:border-[var(--brand-primary)]"
        aria-label={t('explore.search')}
      />

      <div className="scroll-x flex gap-2 mt-5 pb-2 -mx-1 px-1">
        <button className="chip text-sm shrink-0" data-active={category === null} onClick={() => setCategory(null)}>
          {t('explore.all')}
        </button>
        {categories.map((c) => (
          <button
            key={c.id}
            className="chip text-sm shrink-0"
            data-active={category === c.id}
            onClick={() => setCategory(category === c.id ? null : c.id)}
          >
            {c.title[lang]}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <p className="text-neutral-400 mt-10 text-center">{t('explore.empty')}</p>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-8">
          {filtered.map((a) => (
            <ActivityCard key={a.id} activityId={a.id} />
          ))}
        </div>
      )}
    </div>
  )
}
