'use client'

import { useEffect, useRef, useState } from 'react'
import { useI18n } from '@/lib/i18n'
import { getCharacter } from '@/lib/config/characters'
import { getWorksheet, worksheets } from '@/lib/config/worksheets'
import { store } from '@/lib/storage/store'
import { navigate } from '@/lib/router'
import { isArSupported, createArExperience, type ArHandle, type ArStatus } from '@/lib/engines/ar'
import { Spinner } from '@/components/layout/Spinner'

export default function ARView({ characterId }: { characterId: string }) {
  const { t, lang } = useI18n()
  const containerRef = useRef<HTMLDivElement | null>(null)
  const arRef = useRef<ArHandle | null>(null)
  const [supported, setSupported] = useState<boolean | null>(null)
  const [status, setStatus] = useState<ArStatus>('idle')
  const [colors, setColors] = useState<Record<string, string> | null>(null)
  const [starting, setStarting] = useState(false)

  const character = getCharacter(characterId)
  const worksheet = worksheets.find((w) => w.characterId === characterId)

  useEffect(() => {
    const saved = character ? store.getCustomization(character.id) : null
    const id = window.setTimeout(() => setColors(saved?.colors ?? null), 0)
    isArSupported().then(setSupported).catch(() => setSupported(false))
    return () => window.clearTimeout(id)
  }, [characterId])

  useEffect(() => {
    if (!supported || !containerRef.current || !character || arRef.current) return
    let handle: ArHandle | null = null
    createArExperience(containerRef.current, character.id, colors ?? {}, (s) => {
      setStatus(s)
    })
      .then((h) => {
        handle = h
        arRef.current = h
      })
      .catch(() => setSupported(false))
    return () => {
      handle?.dispose()
      arRef.current = null
    }
  }, [supported, characterId])

  if (supported === null) return <Spinner label={t('common.loading')} />

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 w-full">
      <h1 className="text-2xl font-bold text-neutral-800">{t('ar.title')}</h1>
      <p className="text-neutral-500 mt-1 text-sm">
        {character?.name[lang]} - {t('ar.subtitle')}
      </p>

      {supported ? (
        <>
          <div
            ref={containerRef}
            className="rounded-3xl overflow-hidden mt-4 h-[55vh] min-h-[340px] bg-neutral-900"
          />
          <p className="text-sm text-neutral-500 mt-3">{t('ar.instructions')}</p>
          {status === 'running' && (
            <div className="flex flex-wrap gap-2 mt-4">
              <button className="chip" onClick={() => arRef.current?.rotate(-1)}>
                {t('ar.rotateLeft')}
              </button>
              <button className="chip" onClick={() => arRef.current?.rotate(1)}>
                {t('ar.rotateRight')}
              </button>
              <button className="chip" onClick={() => arRef.current?.scaleBy(1.2)}>
                {t('ar.bigger')}
              </button>
              <button className="chip" onClick={() => arRef.current?.scaleBy(0.83)}>
                {t('ar.smaller')}
              </button>
            </div>
          )}
          {status !== 'running' && (
            <button
              className="btn-brand mt-4 px-6 py-3 min-h-12"
              disabled={starting}
              onClick={async () => {
                setStarting(true)
                try {
                  await arRef.current?.startSession()
                } catch {
                  /* status handled via callback */
                }
                setStarting(false)
              }}
            >
              {t('ar.start')}
            </button>
          )}
        </>
      ) : (
        <div className="brand-surface rounded-3xl p-8 mt-6 text-center">
          <p className="text-neutral-600 leading-relaxed">{t('ar.unsupported')}</p>
          <button
            className="btn-brand mt-6 px-6 py-3 min-h-12"
            onClick={() => navigate(`/character?id=${characterId}`)}
          >
            {t('ar.openViewer')}
          </button>
        </div>
      )}

      {worksheet && (
        <button
          className="mt-6 text-sm text-[var(--brand-secondary)] underline underline-offset-4 min-h-11"
          onClick={() => navigate(`/scan?sheet=${worksheet.id}`)}
        >
          {t('viewer.scanCta')}
        </button>
      )}
    </div>
  )
}
