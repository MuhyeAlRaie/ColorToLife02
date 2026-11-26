'use client'

import { useI18n } from '@/lib/i18n'
import { platform } from '@/lib/config/platform'
import { books, services } from '@/lib/config/books'
import { publishedGames } from '@/lib/config/games'
import { navigate, assetPath } from '@/lib/router'
import { ActivityCard } from './cards'
import { WorksheetCard } from './cards'

const STEP_KEYS = [
  { title: 'home.steps1', text: 'home.steps1Text' },
  { title: 'home.steps2', text: 'home.steps2Text' },
  { title: 'home.steps3', text: 'home.steps3Text' },
  { title: 'home.steps4', text: 'home.steps4Text' },
] as const

export default function HomeView() {
  const { t, lang } = useI18n()

  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="hero-gradient">
        <div className="max-w-6xl mx-auto px-4 py-12 md:py-20 text-center flex flex-col items-center gap-5">
          <span className="chip bg-white text-sm" data-active="false">
            {t('home.heroBadge')}
          </span>
          <h1 className="text-3xl md:text-5xl font-extrabold text-neutral-800 leading-tight max-w-3xl">
            {platform.brand.headline[lang]}
          </h1>
          <p className="text-neutral-600 max-w-xl text-base md:text-lg">
            {platform.brand.tagline[lang]}
          </p>
          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto mt-2">
            <button
              className="btn-brand px-8 py-4 text-lg min-h-14"
              onClick={() => navigate('/explore')}
            >
              {t('home.ctaExplore')}
            </button>
            <button
              className="btn-outline-brand bg-white/70 px-8 py-4 text-lg min-h-14"
              onClick={() => navigate('/scan')}
            >
              {t('home.ctaScan')}
            </button>
          </div>
          <p className="text-sm text-neutral-500">{t('home.freeNote')}</p>
          <div className="grid grid-cols-3 gap-3 md:gap-6 w-full max-w-2xl mt-6">
            {platform.featuredActivityIds.slice(0, 3).map((id) => (
              <img
                key={id}
                src={assetPath(
                  id === 'dinosaur-adventure'
                    ? '/assets/thumbnails/activity-dinosaur-001.png'
                    : id === 'star-rocket'
                      ? '/assets/thumbnails/activity-rocket-001.png'
                      : '/assets/thumbnails/activity-butterfly-001.png'
                )}
                alt=""
                className="rounded-2xl shadow-md w-full aspect-square object-cover"
                loading="eager"
              />
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="max-w-6xl mx-auto px-4 py-12 w-full">
        <h2 className="text-2xl md:text-3xl font-bold text-neutral-800 text-center">
          {t('home.howTitle')}
        </h2>
        <p className="text-neutral-500 text-center mt-2">{t('home.howSub')}</p>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
          {STEP_KEYS.map((s, i) => (
            <div key={s.title} className="brand-surface rounded-3xl p-5 text-center">
              <div className="w-10 h-10 mx-auto rounded-full bg-[var(--brand-primary)] text-white font-bold flex items-center justify-center">
                {i + 1}
              </div>
              <h3 className="font-semibold mt-3 text-neutral-800">{t(s.title)}</h3>
              <p className="text-sm text-neutral-500 mt-1.5">{t(s.text)}</p>
            </div>
          ))}
        </div>
        <div className="text-center mt-6">
          <button
            className="text-[var(--brand-secondary)] font-semibold underline underline-offset-4 min-h-11 px-4"
            onClick={() => navigate('/how-it-works')}
          >
            {t('nav.howit')}
          </button>
        </div>
      </section>

      {/* Featured activities */}
      <section className="max-w-6xl mx-auto px-4 py-12 w-full">
        <h2 className="text-2xl md:text-3xl font-bold text-neutral-800 text-center">
          {t('home.featured')}
        </h2>
        <p className="text-neutral-500 text-center mt-2">{t('home.featuredSub')}</p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-8">
          {platform.featuredActivityIds.map((id) => (
            <ActivityCard key={id} activityId={id} />
          ))}
        </div>
        <div className="text-center mt-8">
          <button
            className="btn-outline-brand px-6 py-3 min-h-12"
            onClick={() => navigate('/explore')}
          >
            {t('home.ctaExplore')}
          </button>
        </div>
      </section>

      {/* Experiences */}
      <section className="max-w-6xl mx-auto px-4 py-12 w-full grid md:grid-cols-3 gap-5">
        <div className="brand-surface rounded-3xl p-6">
          <h3 className="font-bold text-lg text-neutral-800">{t('home.showcase3d')}</h3>
          <p className="text-sm text-neutral-500 mt-2">{t('home.showcase3dSub')}</p>
        </div>
        <div className="brand-surface rounded-3xl p-6">
          <h3 className="font-bold text-lg text-neutral-800">{t('home.showcaseAR')}</h3>
          <p className="text-sm text-neutral-500 mt-2">{t('home.showcaseARSub')}</p>
        </div>
        <div className="brand-surface rounded-3xl p-6">
          <h3 className="font-bold text-lg text-neutral-800">{t('home.showcaseGames')}</h3>
          <p className="text-sm text-neutral-500 mt-2">{t('home.showcaseGamesSub')}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {publishedGames().slice(0, 3).map((g) => (
              <button
                key={g.id}
                className="chip text-xs"
                onClick={() =>
                  navigate(
                    g.type === 'adventure3d'
                      ? `/game?id=${g.id}`
                      : g.type === 'colormatch'
                        ? '/games/color-match'
                        : '/games/memory'
                  )
                }
              >
                {g.title[lang]}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Free worksheets strip */}
      <section className="max-w-6xl mx-auto px-4 py-12 w-full">
        <h2 className="text-2xl md:text-3xl font-bold text-neutral-800 text-center">
          {t('worksheets.title')}
        </h2>
        <p className="text-neutral-500 text-center mt-2">{t('worksheets.subtitle')}</p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-8">
          {['dinosaur-001', 'cat-001', 'butterfly-001'].map((id) => (
            <WorksheetCard key={id} worksheetId={id} />
          ))}
        </div>
      </section>

      {/* Books */}
      <section className="max-w-6xl mx-auto px-4 py-12 w-full">
        <div className="brand-surface rounded-3xl p-6 md:p-8 flex flex-col md:flex-row items-center gap-6">
          <img
            src={assetPath(books[0].cover)}
            alt={books[0].title[lang]}
            className="w-44 rounded-2xl shadow"
            loading="lazy"
          />
          <div className="flex-1 text-center md:text-left">
            <h2 className="text-2xl font-bold text-neutral-800">{t('home.books')}</h2>
            <p className="text-neutral-500 mt-2">{t('home.booksSub')}</p>
            <button
              className="btn-brand mt-4 px-6 py-3 min-h-12"
              onClick={() => navigate('/books')}
            >
              {t('nav.books')}
            </button>
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="max-w-6xl mx-auto px-4 py-12 w-full">
        <div className="brand-surface rounded-3xl p-6 md:p-8 text-center">
          <h2 className="text-2xl font-bold text-neutral-800">{t('home.services')}</h2>
          <p className="text-neutral-500 mt-2 max-w-2xl mx-auto">{t('home.servicesSub')}</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6">
            {services.slice(0, 8).map((s) => (
              <div key={s.id} className="rounded-2xl bg-neutral-50 p-4 text-sm text-neutral-600">
                {s.title[lang]}
              </div>
            ))}
          </div>
          <button
            className="btn-brand mt-6 px-6 py-3 min-h-12"
            onClick={() => navigate('/services')}
          >
            {t('home.servicesCta')}
          </button>
        </div>
      </section>

      {/* About + Contact */}
      <section className="max-w-6xl mx-auto px-4 py-12 w-full grid md:grid-cols-2 gap-5">
        <div className="brand-surface rounded-3xl p-6 md:p-8">
          <h2 className="text-2xl font-bold text-neutral-800">{t('home.about')}</h2>
          <p className="text-neutral-600 mt-3 leading-relaxed">{t('home.aboutText')}</p>
          <button
            className="btn-outline-brand mt-4 px-6 py-3 min-h-12"
            onClick={() => navigate('/about')}
          >
            {t('nav.about')}
          </button>
        </div>
        <div className="brand-surface rounded-3xl p-6 md:p-8">
          <h2 className="text-2xl font-bold text-neutral-800">{t('home.contact')}</h2>
          <p className="text-neutral-500 mt-3">{t('home.contactSub')}</p>
          <div className="flex gap-3 mt-4">
            <button
              className="btn-brand px-6 py-3 min-h-12"
              onClick={() => navigate('/contact')}
            >
              {t('common.contactUs')}
            </button>
            <a
              className="btn-outline-brand px-6 py-3 min-h-12 inline-flex items-center"
              href={`https://wa.me/${platform.contact.whatsappNumber}`}
              target="_blank"
              rel="noreferrer"
            >
              WhatsApp
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}
