'use client'

import { useEffect, useRef, useState } from 'react'
import { useI18n } from '@/lib/i18n'
import { getGame } from '@/lib/config/games'
import { getWorksheet, worksheets } from '@/lib/config/worksheets'
import { store } from '@/lib/storage/store'
import { navigate } from '@/lib/router'
import { AdventureGame, type GameHudState } from '@/lib/engines/game-engine'
import { playSfx } from '@/lib/engines/audio'
import Joystick from '@/components/game/Joystick'
import { Spinner } from '@/components/layout/Spinner'

export default function GameView({ gameId }: { gameId: string }) {
  const { t } = useI18n()
  const containerRef = useRef<HTMLDivElement | null>(null)
  const gameRef = useRef<AdventureGame | null>(null)
  const [hud, setHud] = useState<GameHudState | null>(null)
  const [complete, setComplete] = useState(false)
  const [paused, setPaused] = useState(false)
  const [started, setStarted] = useState(false)
  const [colorsInfo, setColorsInfo] = useState<{ colors: Record<string, string>; characterId: string } | null>(null)
  const [ready, setReady] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  const game = getGame(gameId)
  const lastScan = useRef(store.getLastScan())

  useEffect(() => {
    const last = lastScan.current
    if (game?.type === 'adventure3d' && containerRef.current) {
      const g = new AdventureGame(
        containerRef.current,
        game.characterId === 'any' ? last?.characterId ?? 'any' : game.characterId,
        last?.colors ?? {},
        {
          onHud: setHud,
          onComplete: () => setComplete(true),
          onToast: (msg) => {
            playSfx(msg === 'rock' ? 'error' : 'checkpoint')
            setToast(msg)
            setTimeout(() => setToast(null), 1800)
          },
        },
        game.id
      )
      gameRef.current = g
      const id = window.setTimeout(() => {
        setReady(true)
        if (last) {
          setColorsInfo({ colors: last.colors, characterId: last.characterId })
        }
      }, 0)
      const onVis = () => {
        if (document.hidden) {
          g.pause()
          setPaused(true)
        }
      }
      document.addEventListener('visibilitychange', onVis)
      return () => {
        window.clearTimeout(id)
        document.removeEventListener('visibilitychange', onVis)
        g.dispose()
        gameRef.current = null
      }
    }
  }, [gameId])

  if (!game || game.type !== 'adventure3d') {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <p className="text-neutral-500">Game not found.</p>
        <button className="btn-brand mt-4 px-6 py-3" onClick={() => navigate('/games')}>
          {t('nav.games')}
        </button>
      </div>
    )
  }

  const isTouch = typeof window !== 'undefined' && 'ontouchstart' in window

  return (
    <div className="fixed inset-0 z-50 bg-neutral-900 flex flex-col">
      {/* HUD */}
      <div className="absolute top-0 inset-x-0 z-10 flex items-center justify-between px-4 py-3 text-white pointer-events-none">
        <div className="bg-black/45 rounded-full px-4 py-2 text-sm font-semibold flex items-center gap-2">
          <span className="text-yellow-400" aria-hidden>★</span>
          {hud ? `${hud.starsCollected} / ${hud.starsTotal}` : '…'}
          <span className="mx-2 opacity-50">|</span>
          {t('game.hud.checkpoint')} {hud ? `${hud.checkpoints}/${hud.checkpointsTotal}` : ''}
        </div>
        <button
          className="bg-black/45 rounded-full w-11 h-11 flex items-center justify-center pointer-events-auto"
          onClick={() => {
            if (paused) {
              gameRef.current?.resume()
              setPaused(false)
            } else {
              gameRef.current?.pause()
              setPaused(true)
            }
          }}
          aria-label={paused ? t('game.resume') : t('common.pause')}
        >
          {paused ? (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M8 5v14l11-7z" /></svg>
          ) : (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M6 5h4v14H6zM14 5h4v14h-4z" /></svg>
          )}
        </button>
      </div>

      {toast && (
        <div className="absolute top-20 inset-x-0 z-10 flex justify-center pointer-events-none">
          <div className="bg-black/60 text-white text-sm rounded-full px-4 py-2">
            {toast === 'checkpoint'
              ? t('game.hud.checkpoint')
              : toast === 'portalOpen'
                ? t('game.hud.objective')
                : '!'}
          </div>
        </div>
      )}

      <div ref={containerRef} className="flex-1" />

      {/* touch controls */}
      {isTouch && started && !complete && !paused && (
        <div className="absolute bottom-0 inset-x-0 z-10 flex items-end justify-between px-6 pb-8 pointer-events-none">
          <div className="pointer-events-auto">
            <Joystick onChange={(x, y) => gameRef.current?.setJoystick(x, y)} />
          </div>
          <button
            className="pointer-events-auto w-20 h-20 rounded-full bg-white/85 text-neutral-800 font-bold text-lg shadow-lg"
            onPointerDown={(e) => {
              e.preventDefault()
              gameRef.current?.queueJump()
            }}
            aria-label="Jump"
          >
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M12 19V5M5 12l7-7 7 7" /></svg>
          </button>
        </div>
      )}

      {/* intro overlay */}
      {!started && (
        <div className="absolute inset-0 z-20 bg-black/70 flex items-center justify-center p-6 text-center text-white">
          <div className="max-w-md">
            <h1 className="text-3xl font-extrabold">{t('game.introTitle')}</h1>
            <p className="mt-3 text-white/80">{t('game.introText')}</p>
            <p className="mt-2 text-sm text-white/60">{t('game.desktopControls')}</p>
            <p className="mt-1 text-sm text-white/60">{t('game.mobileControls')}</p>
            {!colorsInfo && (
              <p className="mt-3 text-sm text-yellow-300">{t('game.needColors')}</p>
            )}
            <button
              className="btn-brand mt-6 px-8 py-4 min-h-14 text-lg"
              disabled={!ready}
              onClick={() => {
                gameRef.current?.start()
                setStarted(true)
                playSfx('tap')
              }}
            >
              {t('game.start')}
            </button>
            <div>
              <button
                className="mt-4 text-sm text-white/70 underline underline-offset-4 min-h-11 px-3"
                onClick={() => navigate('/games')}
              >
                {t('common.back')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* pause overlay */}
      {paused && started && !complete && (
        <div className="absolute inset-0 z-20 bg-black/60 flex items-center justify-center text-white">
          <div className="text-center">
            <h2 className="text-2xl font-bold">{t('game.paused')}</h2>
            <button
              className="btn-brand mt-5 px-7 py-3.5 min-h-12"
              onClick={() => {
                gameRef.current?.resume()
                setPaused(false)
              }}
            >
              {t('game.resume')}
            </button>
          </div>
        </div>
      )}

      {/* completion overlay */}
      {complete && (
        <div className="absolute inset-0 z-20 bg-black/75 flex items-center justify-center p-6 text-center text-white">
          <div className="max-w-md">
            <div className="flex gap-1.5 justify-center" aria-hidden>
              {[0, 1, 2].map((i) => (
                <svg key={i} width="34" height="34" viewBox="0 0 24 24" fill="#FFD54F" stroke="#FFB300"><path d="M12 2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.2l-6.1 3.4 1.4-6.8L2.2 9.1l6.9-.8z" /></svg>
              ))}
            </div>
            <h2 className="text-3xl font-extrabold mt-3">{t('game.completeTitle')}</h2>
            <p className="mt-3 text-white/80">{t('game.completeText')}</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center mt-6">
              <button
                className="btn-brand px-6 py-3 min-h-12"
                onClick={() => {
                  gameRef.current?.restart()
                  setComplete(false)
                }}
              >
                {t('game.playAgain')}
              </button>
              <button
                className="btn-outline-brand px-6 py-3 min-h-12 !text-white"
                onClick={() => navigate('/games')}
              >
                {t('nav.games')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
