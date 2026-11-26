'use client'

import React, { Suspense, useEffect, useState } from 'react'
import { useRoute } from '@/lib/router'
import { I18nProvider } from '@/lib/i18n'
import { platform } from '@/lib/config/platform'
import { registerServiceWorker, applyUpdate } from '@/lib/pwa'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import { Spinner } from '@/components/layout/Spinner'

import HomeView from '@/components/views/HomeView'
import ExploreView from '@/components/views/ExploreView'
import WorksheetsView from '@/components/views/WorksheetsView'
import HowItWorksView from '@/components/views/HowItWorksView'
import BooksView from '@/components/views/BooksView'
import ServicesView from '@/components/views/ServicesView'
import AboutView from '@/components/views/AboutView'
import ContactView from '@/components/views/ContactView'
import ScanView from '@/components/views/ScanView'
import GamesView from '@/components/views/GamesView'
import ColorMatchView from '@/components/views/ColorMatchView'
import MemoryView from '@/components/views/MemoryView'

// Heavy 3D views are code-split: the engine bundle is only downloaded
// when the child actually opens these experiences.
const CharacterView = React.lazy(() => import('@/components/views/CharacterView'))
const ARView = React.lazy(() => import('@/components/views/ARView'))
const GameView = React.lazy(() => import('@/components/views/GameView'))

function applyBrand() {
  const root = document.documentElement
  root.style.setProperty('--brand-primary', platform.brand.primary)
  root.style.setProperty('--brand-secondary', platform.brand.secondary)
  root.style.setProperty('--brand-accent', platform.brand.accent)
  root.style.setProperty('--brand-background', platform.brand.background)
}

export default function AppRoot() {
  const route = useRoute()
  const [updateReady, setUpdateReady] = useState(false)

  useEffect(() => {
    applyBrand()
    registerServiceWorker(() => setUpdateReady(true))
  }, [])

  let view: React.ReactNode
  switch (route.path) {
    case '/':
      view = <HomeView />
      break
    case '/explore':
      view = <ExploreView />
      break
    case '/worksheets':
      view = <WorksheetsView />
      break
    case '/how-it-works':
      view = <HowItWorksView />
      break
    case '/scan':
      view = <ScanView initialSheet={route.params.get('sheet')} />
      break
    case '/character':
      view = (
        <Suspense fallback={<Spinner />}>
          <CharacterView characterId={route.params.get('id') ?? 'dinosaur-main'} />
        </Suspense>
      )
      break
    case '/ar':
      view = (
        <Suspense fallback={<Spinner />}>
          <ARView characterId={route.params.get('id') ?? 'dinosaur-main'} />
        </Suspense>
      )
      break
    case '/game':
      view = (
        <Suspense fallback={<Spinner />}>
          <GameView gameId={route.params.get('id') ?? 'my-character-adventure'} />
        </Suspense>
      )
      break
    case '/games':
      view = <GamesView />
      break
    case '/games/color-match':
      view = <ColorMatchView />
      break
    case '/games/memory':
      view = <MemoryView />
      break
    case '/books':
      view = <BooksView />
      break
    case '/services':
      view = <ServicesView />
      break
    case '/about':
      view = <AboutView />
      break
    case '/contact':
      view = <ContactView />
      break
    default:
      view = <HomeView />
  }

  return (
    <I18nProvider>
      <div className="min-h-screen flex flex-col brand-bg">
        <Header />
        <main className="flex-1">{view}</main>
        <Footer />
        {updateReady && (
          <div className="fixed bottom-4 inset-x-4 z-50 flex justify-center">
            <div className="bg-neutral-900 text-white rounded-full shadow-lg px-5 py-3 flex items-center gap-4 text-sm">
              <span>A new version is available.</span>
              <button
                className="underline font-semibold"
                onClick={() => applyUpdate()}
              >
                Refresh
              </button>
            </div>
          </div>
        )}
      </div>
    </I18nProvider>
  )
}
