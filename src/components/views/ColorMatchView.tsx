'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useI18n } from '@/lib/i18n'
import { navigate } from '@/lib/router'
import { playSfx } from '@/lib/engines/audio'

/**
 * Color Matching - a lightweight educational mini-game. Tap the colored
 * button that matches the word shown at the top.
 */

const COLORS = [
  { hex: '#EF5350', en: 'Red', ar: 'أحمر' },
  { hex: '#FFB74D', en: 'Orange', ar: 'برتقالي' },
  { hex: '#FFD54F', en: 'Yellow', ar: 'أصفر' },
  { hex: '#66BB6A', en: 'Green', ar: 'أخضر' },
  { hex: '#AB47BC', en: 'Purple', ar: 'بنفسجي' },
  { hex: '#FF8A65', en: 'Coral', ar: 'مرجاني' },
] as const

interface Round {
  targetIndex: number
  options: number[]
}

function newRound(): Round {
  const targetIndex = Math.floor(Math.random() * COLORS.length)
  const others = COLORS.map((_, i) => i).filter((i) => i !== targetIndex)
  const shuffled = others.sort(() => Math.random() - 0.5).slice(0, 3)
  const options = [targetIndex, ...shuffled].sort(() => Math.random() - 0.5)
  return { targetIndex, options }
}

export default function ColorMatchView() {
  const { t, lang } = useI18n()
  const [round, setRound] = useState<Round>(newRound)
  const [score, setScore] = useState(0)
  const [timeLeft, setTimeLeft] = useState(30)
  const [over, setOver] = useState(false)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    timerRef.current = setInterval(() => {
      setTimeLeft((s) => {
        if (s <= 1) {
          clearInterval(timerRef.current!)
          setOver(true)
          playSfx('win')
          return 0
        }
        return s - 1
      })
    }, 1000)
    return () => clearInterval(timerRef.current!)
  }, [])

  const pick = useCallback(
    (index: number) => {
      if (over) return
      if (index === round.targetIndex) {
        playSfx('match')
        setScore((s) => s + 1)
      } else {
        playSfx('error')
        setScore((s) => Math.max(0, s - 1))
      }
      setRound(newRound())
    },
    [over, round]
  )

  const restart = () => {
    setScore(0)
    setTimeLeft(30)
    setOver(false)
    setRound(newRound())
  }

  const target = COLORS[round.targetIndex]

  return (
    <div className="max-w-2xl mx-auto px-4 py-10 w-full text-center">
      <button
        className="text-sm text-neutral-500 underline underline-offset-4 min-h-9"
        onClick={() => navigate('/games')}
      >
        ← {t('nav.games')}
      </button>
      <h1 className="text-2xl font-bold text-neutral-800 mt-3">{t('games.colorMatch.title')}</h1>
      <p className="text-neutral-500 mt-1 text-sm">{t('games.colorMatch.text')}</p>

      <div className="flex justify-center gap-6 mt-6 text-sm">
        <div>
          <span className="text-neutral-400">{t('games.colorMatch.score')}: </span>
          <span className="font-bold text-[var(--brand-primary)]">{score}</span>
        </div>
        <div>
          <span className="text-neutral-400">{t('games.colorMatch.time')}: </span>
          <span className="font-bold text-[var(--brand-secondary)]">{timeLeft}</span>
        </div>
      </div>

      {over ? (
        <div className="brand-surface rounded-3xl p-8 mt-10">
          <p className="text-lg text-neutral-700">{t('games.colorMatch.over')}</p>
          <p className="text-4xl font-extrabold text-[var(--brand-primary)] mt-2">{score}</p>
          <button className="btn-brand mt-6 px-6 py-3 min-h-12" onClick={restart}>
            {t('games.colorMatch.playAgain')}
          </button>
        </div>
      ) : (
        <>
          <div
            className="mt-10 mx-auto rounded-3xl h-28 w-56 max-w-full shadow-md"
            style={{ background: target.hex }}
            aria-hidden
          />
          <p className="text-3xl font-extrabold text-neutral-800 mt-5">
            {lang === 'ar' ? target.ar : target.en}
          </p>
          <div className="grid grid-cols-2 gap-4 mt-8 max-w-sm mx-auto">
            {round.options.map((i) => (
              <button
                key={i}
                className="rounded-3xl h-24 shadow transition-transform active:scale-95"
                style={{ background: COLORS[i].hex }}
                onClick={() => pick(i)}
                aria-label={lang === 'ar' ? COLORS[i].ar : COLORS[i].en}
              />
            ))}
          </div>
        </>
      )}
    </div>
  )
}
