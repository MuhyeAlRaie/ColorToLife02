'use client'

import { useI18n } from '@/lib/i18n'
import { publishedGames, games } from '@/lib/config/games'
import { navigate, assetPath } from '@/lib/router'
import { playSfx } from '@/lib/engines/audio'

export default function GamesView() {
  const { t, lang } = useI18n()
  return (
    <div className="max-w-6xl mx-auto px-4 py-10 w-full">
      <h1 className="text-3xl font-bold text-neutral-800">{t('games.title')}</h1>
      <p className="text-neutral-500 mt-2">{t('games.subtitle')}</p>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-8">
        {publishedGames().map((g) => (
          <div key={g.id} className="brand-surface rounded-3xl overflow-hidden shadow-sm flex flex-col">
            {g.thumbnail && (
              <img src={assetPath(g.thumbnail)} alt={g.title[lang]} className="w-full aspect-video object-cover" loading="lazy" />
            )}
            <div className="p-5 flex flex-col gap-2 flex-1">
              <h2 className="font-bold text-lg text-neutral-800">{g.title[lang]}</h2>
              <p className="text-sm text-neutral-500 flex-1">{g.description[lang]}</p>
              {g.type === 'adventure3d' && (
                <span className="text-xs font-medium text-[var(--brand-secondary)]">
                  {t('games.withYourCharacter')}
                </span>
              )}
              <button
                className="btn-brand mt-2 px-4 py-3 min-h-12"
                onClick={() => {
                  playSfx('tap')
                  navigate(
                    g.type === 'adventure3d'
                      ? `/game?id=${g.id}`
                      : g.type === 'colormatch'
                        ? '/games/color-match'
                        : '/games/memory'
                  )
                }}
              >
                {g.type === 'adventure3d' ? t('games.startAdventure') : t('common.playNow')}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
