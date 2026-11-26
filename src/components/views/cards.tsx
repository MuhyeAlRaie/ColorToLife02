'use client'

import { useI18n } from '@/lib/i18n'
import { publishedActivities, getActivity } from '@/lib/config/activities'
import { getWorksheet } from '@/lib/config/worksheets'
import { getCharacter } from '@/lib/config/characters'
import { getCategory } from '@/lib/config/categories'
import { navigate, assetPath } from '@/lib/router'
import { playSfx } from '@/lib/engines/audio'

/** Card for an activity (used on Home + Explore). */
export function ActivityCard({ activityId }: { activityId: string }) {
  const { t, lang } = useI18n()
  const activity = getActivity(activityId)
  if (!activity) return null
  const worksheet = getWorksheet(activity.worksheetId)
  const character = getCharacter(activity.characterId)
  const category = getCategory(activity.category)

  return (
    <div className="brand-surface rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col">
      <button
        className="block text-left"
        onClick={() => {
          playSfx('tap')
          navigate(`/character?id=${activity.characterId}`)
        }}
        aria-label={activity.title[lang]}
      >
        <img
          src={assetPath(activity.thumbnail)}
          alt={activity.title[lang]}
          className="w-full aspect-square object-cover"
          loading="lazy"
        />
      </button>
      <div className="p-4 flex flex-col gap-2 flex-1">
        <div className="flex items-center gap-2 flex-wrap">
          {category && (
            <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-[color-mix(in_srgb,var(--brand-secondary)_14%,transparent)] text-[var(--brand-secondary)]">
              {category.title[lang]}
            </span>
          )}
          <span className="text-xs text-neutral-400">
            {t('common.ageGroup')} {activity.ageGroup}
          </span>
        </div>
        <h3 className="font-semibold text-neutral-800">{activity.title[lang]}</h3>
        <p className="text-sm text-neutral-500 flex-1">{activity.description[lang]}</p>
        <div className="grid grid-cols-2 gap-2 mt-1">
          <button
            className="btn-outline-brand px-3 py-2 text-sm min-h-11"
            onClick={() => navigate(`/worksheets?s=${activity.worksheetId}`)}
          >
            {t('common.download')}
          </button>
          <button
            className="btn-brand px-3 py-2 text-sm min-h-11"
            onClick={() => {
              playSfx('tap')
              navigate(`/scan?sheet=${activity.worksheetId}`)
            }}
          >
            {t('common.startScanning')}
          </button>
        </div>
        {character && (
          <p className="text-xs text-neutral-400">
            {t('worksheets.linkedCharacter')}: {character.name[lang]}
          </p>
        )}
      </div>
    </div>
  )
}

/** Card for a coloring worksheet (worksheets page). */
export function WorksheetCard({ worksheetId, selected }: { worksheetId: string; selected?: boolean }) {
  const { t, lang } = useI18n()
  const ws = getWorksheet(worksheetId)
  if (!ws) return null
  const character = getCharacter(ws.characterId)
  const category = getCategory(ws.category)

  return (
    <div
      className={`brand-surface rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col ${
        selected ? 'ring-2 ring-[var(--brand-primary)]' : ''
      }`}
    >
      <img
        src={assetPath(ws.previewPath)}
        alt={ws.title[lang]}
        className="w-full object-contain bg-white"
        loading="lazy"
      />
      <div className="p-4 flex flex-col gap-2 flex-1">
        <div className="flex items-center gap-2 flex-wrap">
          {category && (
            <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-[color-mix(in_srgb,var(--brand-secondary)_14%,transparent)] text-[var(--brand-secondary)]">
              {category.title[lang]}
            </span>
          )}
          <span className="text-xs text-neutral-400">
            {t('common.ageGroup')} {ws.ageGroup}
          </span>
        </div>
        <h3 className="font-semibold text-neutral-800">{ws.title[lang]}</h3>
        <p className="text-sm text-neutral-500 flex-1">{ws.description[lang]}</p>
        {character && (
          <p className="text-xs text-neutral-400">
            {t('worksheets.linkedCharacter')}: {character.name[lang]}
          </p>
        )}
        <div className="grid grid-cols-2 gap-2">
          <a
            className="btn-outline-brand px-3 py-2 text-sm min-h-11 text-center inline-flex items-center justify-center"
            href={assetPath(ws.printPath)}
            download={`${ws.id}.png`}
          >
            {t('common.download')}
          </a>
          <button
            className="btn-outline-brand px-3 py-2 text-sm min-h-11"
            onClick={() => {
              import('@/lib/pwa').then((m) => m.printImage(assetPath(ws.printPath), ws.title.en))
            }}
          >
            {t('common.print')}
          </button>
          <button
            className="col-span-2 btn-brand px-3 py-2.5 text-sm min-h-11"
            onClick={() => {
              playSfx('tap')
              navigate(`/scan?sheet=${ws.id}`)
            }}
          >
            {t('common.scanThis')}
          </button>
          <button
            className="col-span-2 text-sm text-[var(--brand-secondary)] underline underline-offset-4 min-h-9"
            onClick={() => navigate(`/character?id=${ws.characterId}`)}
          >
            {t('common.viewCharacter')}
          </button>
        </div>
      </div>
    </div>
  )
}
