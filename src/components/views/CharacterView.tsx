'use client'

import { useEffect, useRef, useState } from 'react'
import { useI18n } from '@/lib/i18n'
import { getCharacter } from '@/lib/config/characters'
import { getWorksheet, worksheets } from '@/lib/config/worksheets'
import { getGame } from '@/lib/config/games'
import { store } from '@/lib/storage/store'
import { navigate } from '@/lib/router'
import { CharacterViewer } from '@/lib/engines/viewer'
import { isArSupported } from '@/lib/engines/ar'
import { playSfx } from '@/lib/engines/audio'
import { Spinner } from '@/components/layout/Spinner'

export default function CharacterView({ characterId }: { characterId: string }) {
  const { t, lang } = useI18n()
  const containerRef = useRef<HTMLDivElement | null>(null)
  const viewerRef = useRef<CharacterViewer | null>(null)
  const [ready, setReady] = useState(false)
  const [colors, setColors] = useState<Record<string, string> | null>(null)
  const [arSupported, setArSupported] = useState<boolean | null>(null)
  const [currentAnim, setCurrentAnim] = useState('idle')

  const character = getCharacter(characterId)
  const worksheet = character ? findWorksheetForCharacter(character.id) : undefined
  const gameId = getGame('my-character-adventure')?.id ?? 'my-character-adventure'

  useEffect(() => {
    const saved = character ? store.getCustomization(character.id) : null
    const id = window.setTimeout(() => setColors(saved?.colors ?? null), 0)
    isArSupported().then(setArSupported).catch(() => setArSupported(false))
    return () => window.clearTimeout(id)
  }, [characterId, character])

  // Apply scanned colors whenever they arrive (the viewer may already be built)
  useEffect(() => {
    if (colors) viewerRef.current?.applyColors(colors)
  }, [colors, ready])

  useEffect(() => {
    if (!containerRef.current || !character) return
    const viewer = new CharacterViewer(containerRef.current, character.id, colors ?? {}, {
      onLoaded: () => setReady(true),
    })
    viewerRef.current = viewer
    return () => {
      viewer.dispose()
      viewerRef.current = null
    }
  }, [characterId])

  if (!character) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <p className="text-neutral-500">Character not found.</p>
        <button className="btn-brand mt-4 px-6 py-3" onClick={() => navigate('/explore')}>
          {t('nav.explore')}
        </button>
      </div>
    )
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 w-full">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-neutral-800">{character.name[lang]}</h1>
        {worksheet && (
          <button
            className="text-sm text-[var(--brand-secondary)] underline underline-offset-4 min-h-11 px-2"
            onClick={() => navigate(`/scan?sheet=${worksheet.id}`)}
          >
            {t('viewer.scanCta')}
          </button>
        )}
      </div>
      {!colors && <p className="text-sm text-neutral-500 mt-2">{t('viewer.noColors')}</p>}
      {colors && (
        <div className="flex flex-wrap items-center gap-2 mt-3">
          <span className="text-xs text-neutral-400">{t('viewer.yourColors')}:</span>
          {character.colorableParts.map((p) => (
            <span key={p.mesh} className="flex items-center gap-1.5 text-xs text-neutral-600">
              <span
                className="w-5 h-5 rounded-full border border-neutral-200 inline-block"
                style={{ background: colors[p.region] ?? p.defaultColor }}
              />
              {p.label[lang]}
            </span>
          ))}
        </div>
      )}

      <div
        ref={containerRef}
        className="relative rounded-3xl overflow-hidden mt-4 h-[52vh] min-h-[340px] brand-surface"
        aria-label={t('viewer.controlsHint')}
      >
        {!ready && (
          <div className="absolute inset-0 flex items-center justify-center">
            <Spinner label={t('common.loading')} />
          </div>
        )}
      </div>
      <p className="text-xs text-neutral-400 mt-2 text-center">{t('viewer.controlsHint')}</p>

      <div className="mt-5">
        <h2 className="text-sm font-semibold text-neutral-600 mb-2">{t('viewer.animations')}</h2>
        <div className="flex flex-wrap gap-2">
          {character.animations.map((anim) => (
            <button
              key={anim.id}
              className="chip text-sm"
              data-active={currentAnim === anim.id}
              onClick={() => {
                setCurrentAnim(anim.id)
                playSfx('tap')
                viewerRef.current?.playAnimation(anim.id)
                if (!anim.loop) {
                  setTimeout(() => setCurrentAnim('idle'), 2200)
                }
              }}
            >
              {anim.label[lang]}
            </button>
          ))}
          <button
            className="chip text-sm"
            onClick={() => {
              viewerRef.current?.resetView()
              viewerRef.current?.playAnimation('idle')
              setCurrentAnim('idle')
            }}
          >
            {t('common.reset')}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-6">
        <button
          className="btn-brand px-4 py-3 min-h-12"
          onClick={() => navigate(`/game?id=${gameId}`)}
        >
          {t('common.playGame')}
        </button>
        <button
          className="btn-outline-brand px-4 py-3 min-h-12"
          onClick={() => navigate(`/ar?id=${character.id}`)}
        >
          {t('common.launchAR')}
          {arSupported === false && <span className="text-xs"> (3D fallback)</span>}
        </button>
        <button
          className="btn-outline-brand px-4 py-3 min-h-12"
          onClick={() => navigate('/explore')}
        >
          {t('nav.explore')}
        </button>
      </div>
      {arSupported === false && (
        <p className="text-xs text-neutral-400 mt-3">{t('viewer.arUnsupported')}</p>
      )}
    </div>
  )
}

function findWorksheetForCharacter(characterId: string) {
  return worksheets.find((w) => w.characterId === characterId)
}
