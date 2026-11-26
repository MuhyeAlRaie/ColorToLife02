'use client'

import { useState } from "react"
import { useI18n } from '@/lib/i18n'
import { worksheets } from '@/lib/config/worksheets'
import { WorksheetCard } from './cards'

export default function WorksheetsView({ initialSheet }: { initialSheet?: string | null }) {
  const { t } = useI18n()
  const [selected, setSelected] = useState<string | null>(initialSheet ?? null)
  const [prevInit, setPrevInit] = useState(initialSheet)
  if (prevInit !== initialSheet) {
    setPrevInit(initialSheet)
    setSelected(initialSheet ?? null)
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-10 w-full">
      <h1 className="text-3xl font-bold text-neutral-800">{t('worksheets.title')}</h1>
      <p className="text-neutral-500 mt-2">{t('worksheets.subtitle')}</p>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-8">
        {worksheets.map((ws) => (
          <WorksheetCard key={ws.id} worksheetId={ws.id} selected={selected === ws.id} />
        ))}
      </div>
    </div>
  )
}
