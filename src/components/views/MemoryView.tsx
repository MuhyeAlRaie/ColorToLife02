'use client'

import { useEffect, useMemo, useState } from 'react'
import { useI18n } from '@/lib/i18n'
import { navigate } from '@/lib/router'
import { playSfx } from '@/lib/engines/audio'

/**
 * Memory Game - flip cards and find matching color/shape pairs.
 * Cards use colored shapes (no text needed), suitable for early ages.
 */

type Shape = 'circle' | 'square' | 'triangle' | 'star' | 'heart' | 'diamond'

const DECK: { shape: Shape; color: string }[] = [
  { shape: 'circle', color: '#EF5350' },
  { shape: 'square', color: '#66BB6A' },
  { shape: 'triangle', color: '#FFB74D' },
  { shape: 'star', color: '#FFD54F' },
  { shape: 'heart', color: '#AB47BC' },
  { shape: 'diamond', color: '#26A69A' },
]

interface Card {
  id: number
  shape: Shape
  color: string
  flipped: boolean
  matched: boolean
}

function shuffledDeck(): Card[] {
  const pairs = [...DECK, ...DECK]
    .map((c, i) => ({ ...c, id: i }))
    .sort(() => Math.random() - 0.5)
  return pairs.map((c) => ({ ...c, flipped: false, matched: false }))
}

function ShapeIcon({ shape, color, size = 42 }: { shape: Shape; color: string; size?: number }) {
  const common = { fill: color, width: size, height: size, viewBox: '0 0 24 24' } as const
  switch (shape) {
    case 'circle':
      return <svg {...common}><circle cx="12" cy="12" r="9" /></svg>
    case 'square':
      return <svg {...common}><rect x="3" y="3" width="18" height="18" rx="4" /></svg>
    case 'triangle':
      return <svg {...common}><path d="M12 3l9 17H3z" /></svg>
    case 'star':
      return <svg {...common}><path d="M12 2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.2l-6.1 3.4 1.4-6.8L2.2 9.1l6.9-.8z" /></svg>
    case 'heart':
      return <svg {...common}><path d="M12 21C5 14 3 11 3 7.5A4.5 4.5 0 0 1 12 6a4.5 4.5 0 0 1 9 1.5C21 11 19 14 12 21z" /></svg>
    case 'diamond':
      return <svg {...common}><path d="M12 2l7 10-7 10-7-10z" /></svg>
  }
}

export default function MemoryView() {
  const { t } = useI18n()
  const [cards, setCards] = useState<Card[]>(shuffledDeck)
  const [picked, setPicked] = useState<number[]>([])
  const [moves, setMoves] = useState(0)
  const [won, setWon] = useState(false)
  const [lock, setLock] = useState(false)

  const resolvePair = (a: number, b: number) => {
    const cardA = cards.find((c) => c.id === a)!
    const cardB = cards.find((c) => c.id === b)!
    if (cardA.shape === cardB.shape && cardA.color === cardB.color) {
      playSfx('match')
      setTimeout(() => {
        setCards((cs) =>
          cs.map((c) => (c.id === a || c.id === b ? { ...c, matched: true, flipped: true } : c))
        )
        setPicked([])
        setLock(false)
      }, 350)
    } else {
      playSfx('flip')
      setTimeout(() => {
        setCards((cs) =>
          cs.map((c) => (c.id === a || c.id === b ? { ...c, flipped: false } : c))
        )
        setPicked([])
        setLock(false)
      }, 850)
    }
  }

  const flip = (card: Card) => {
    if (lock || card.flipped || card.matched || won) return
    playSfx('flip')
    setCards((cs) => cs.map((c) => (c.id === card.id ? { ...c, flipped: true } : c)))
    if (picked.length === 0) {
      setPicked([card.id])
      return
    }
    const [a] = picked
    const firstCard = cards.find((c) => c.id === a)!
    if (firstCard.id === card.id) return
    setMoves((m) => m + 1)
    setPicked([a, card.id])
    setLock(true)
    resolvePair(a, card.id)
  }

  useEffect(() => {
    if (cards.length > 0 && cards.every((c) => c.matched)) {
      const id = window.setTimeout(() => {
        setWon(true)
        playSfx('win')
      }, 100)
      return () => window.clearTimeout(id)
    }
  }, [cards])

  const restart = () => {
    setCards(shuffledDeck())
    setPicked([])
    setMoves(0)
    setWon(false)
  }

  return (
    <div className="max-w-xl mx-auto px-4 py-10 w-full text-center">
      <button
        className="text-sm text-neutral-500 underline underline-offset-4 min-h-9"
        onClick={() => navigate('/games')}
      >
        ← {t('nav.games')}
      </button>
      <h1 className="text-2xl font-bold text-neutral-800 mt-3">{t('games.memory.title')}</h1>
      <p className="text-neutral-500 mt-1 text-sm">{t('games.memory.text')}</p>
      <p className="mt-3 text-sm">
        <span className="text-neutral-400">{t('games.memory.moves')}: </span>
        <span className="font-bold text-[var(--brand-primary)]">{moves}</span>
      </p>

      <div className="grid grid-cols-4 gap-3 mt-8">
        {cards.map((c) => (
          <button
            key={c.id}
            className={`aspect-square rounded-2xl flex items-center justify-center transition-colors ${
              c.flipped || c.matched ? 'bg-white border border-neutral-200' : 'bg-[var(--brand-primary)]'
            }`}
            onClick={() => flip(c)}
            aria-label={c.flipped || c.matched ? `${c.shape}` : 'card'}
          >
            {c.flipped || c.matched ? (
              <ShapeIcon shape={c.shape} color={c.color} />
            ) : (
              <svg width="26" height="26" viewBox="0 0 24 24" fill="rgba(255,255,255,0.6)"><circle cx="12" cy="12" r="5" /></svg>
            )}
          </button>
        ))}
      </div>

      {won && (
        <div className="brand-surface rounded-3xl p-8 mt-8">
          <p className="text-lg text-neutral-700">{t('games.memory.won')}</p>
          <button className="btn-brand mt-5 px-6 py-3 min-h-12" onClick={restart}>
            {t('game.playAgain')}
          </button>
        </div>
      )}
    </div>
  )
}
