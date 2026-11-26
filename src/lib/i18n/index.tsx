'use client'

import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'

export type Lang = 'en' | 'ar'

/**
 * English dictionary - the source of truth for interface labels.
 * Arabic lives in ar.ts and must mirror these keys exactly.
 */
export const en = {
  'nav.home': 'Home',
  'nav.explore': 'Explore Activities',
  'nav.worksheets': 'Coloring Sheets',
  'nav.scan': 'Scan & Bring to Life',
  'nav.games': 'Games',
  'nav.books': 'Coloring Books',
  'nav.services': 'Services',
  'nav.howit': 'How It Works',
  'nav.about': 'About',
  'nav.contact': 'Contact',
  'nav.menu': 'Menu',
  'nav.installApp': 'Install App',

  'common.free': 'Free',
  'common.freeBadge': '100% free platform',
  'common.download': 'Download',
  'common.print': 'Print',
  'common.startScanning': 'Start Scanning',
  'common.view3d': 'View in 3D',
  'common.launchAR': 'Launch AR',
  'common.playGame': 'Play Game',
  'common.playNow': 'Play Now',
  'common.trySample': 'Try a sample photo',
  'common.back': 'Back',
  'common.home': 'Go Home',
  'common.retry': 'Try Again',
  'common.continue': 'Continue',
  'common.close': 'Close',
  'common.loading': 'Loading…',
  'common.processing': 'Processing…',
  'common.language': 'العربية',
  'common.comingSoon': 'Coming soon',
  'common.ageGroup': 'Age',
  'common.pages': 'pages',
  'common.category': 'Category',
  'common.character': 'Character',
  'common.reset': 'Reset',
  'common.play': 'Play',
  'common.pause': 'Pause',
  'common.restart': 'Restart',
  'common.quantity': 'Quantity',
  'common.orderWhatsapp': 'Order on WhatsApp',
  'common.contactUs': 'Contact us',
  'common.askPrice': 'Ask for the price on WhatsApp',
  'common.viewActivity': 'Open Activity',
  'common.viewCharacter': 'View Character',
  'common.scanThis': 'Scan This Sheet',

  'home.heroBadge': 'Free interactive coloring, 3D & AR',
  'home.ctaExplore': 'Explore Activities',
  'home.ctaScan': 'Scan a Drawing',
  'home.freeNote': 'Completely free - no accounts, no subscriptions.',
  'home.featured': 'Featured Activities',
  'home.featuredSub': 'Pick an activity, print its sheet, and bring it to life.',
  'home.howTitle': 'How It Works',
  'home.howSub': 'From paper to play in four simple steps.',
  'home.showcase3d': 'Interactive 3D Characters',
  'home.showcase3dSub': 'Rotate, zoom and play animations with your own colored character.',
  'home.showcaseAR': 'Augmented Reality',
  'home.showcaseARSub': 'Place your character on your desk, in your room, anywhere.',
  'home.showcaseGames': 'Play Real Games',
  'home.showcaseGamesSub': 'Run, jump and collect stars with the character you colored.',
  'home.books': 'Coloring Books',
  'home.booksSub': 'Printed collections, ordered easily through WhatsApp.',
  'home.services': 'Vortigate Services',
  'home.servicesSub': 'Custom platforms, characters, games and experiences for schools and organizations.',
  'home.servicesCta': 'Explore services',
  'home.about': 'About the Platform',
  'home.aboutText': 'Vortigate builds playful learning experiences. This platform lets children color printed worksheets, scan them with a phone camera and watch their own creation come to life as a 3D character they can visit in augmented reality and play real games with. Everything runs right on your device, and the experience is always free.',
  'home.contact': 'Get in Touch',
  'home.contactSub': 'Questions, ideas or a project in mind? We would love to hear from you.',
  'home.steps1': 'Pick & Print',
  'home.steps1Text': 'Choose a coloring sheet and print it for free.',
  'home.steps2': 'Color It',
  'home.steps2Text': 'Use crayons, markers or pencils - any colors you like.',
  'home.steps3': 'Scan It',
  'home.steps3Text': 'Open the platform on a phone and scan your artwork.',
  'home.steps4': 'Play With It',
  'home.steps4Text': 'See your character in 3D, place it in AR, and play games.',

  'explore.title': 'Explore Activities',
  'explore.subtitle': 'Browse activities by category or search for your favorite character.',
  'explore.search': 'Search activities…',
  'explore.all': 'All',
  'explore.empty': 'No activities match your search yet.',

  'worksheets.title': 'Free Coloring Sheets',
  'worksheets.subtitle': 'Download, print and color - then scan to bring your character to life.',
  'worksheets.linkedCharacter': 'Linked character',

  'howit.title': 'How It Works',
  'howit.subtitle': 'A simple journey from paper to play.',
  'howit.step1': 'Pick an Activity',
  'howit.step1Text': 'Browse the free library and choose a coloring sheet you love.',
  'howit.step2': 'Print and Color',
  'howit.step2Text': 'Print the sheet at home or at school and color every part with your favorite colors.',
  'howit.step3': 'Scan Your Artwork',
  'howit.step3Text': 'Open the Scan page on a phone, point the camera at your colored sheet or upload a photo. The platform reads the colors from every region of the page.',
  'howit.step4': 'Watch It Come to Life',
  'howit.step4Text': 'Your colors are applied to the 3D character - rotate it, zoom it and play its animations.',
  'howit.step5': 'Place It in Your World',
  'howit.step5Text': 'On supported devices, launch AR to put your character on your desk or in your room.',
  'howit.step6': 'Play Together',
  'howit.step6Text': 'Jump into real games that use the exact character you colored.',
  'howit.note': 'The scanner works with the prepared worksheets in the library - every sheet knows exactly which colors belong to which part of the character.',

  'scan.title': 'Scan & Bring to Life',
  'scan.subtitle': 'Pick the sheet you colored, then scan it or upload a photo.',
  'scan.pickSheet': 'Which sheet did you color?',
  'scan.camera': 'Scan with Camera',
  'scan.upload': 'Upload a Photo',
  'scan.startCamera': 'Open Camera',
  'scan.capture': 'Capture',
  'scan.stopCamera': 'Close Camera',
  'scan.cameraError': 'The camera is not available. Check the permission and try again, or upload a photo instead.',
  'scan.cameraDenied': 'Camera permission was denied. Allow camera access in your browser settings, or upload a photo instead.',
  'scan.processing': 'Reading your colors…',
  'scan.stepDetect': 'Finding the worksheet',
  'scan.stepWarp': 'Straightening the page',
  'scan.stepId': 'Identifying the sheet',
  'scan.stepColors': 'Extracting colors',
  'scan.resultTitle': 'Your character is ready!',
  'scan.resultSub': 'Here are the colors we found on your sheet.',
  'scan.lowConfidence': 'We could not read enough color from this photo. Move to a brighter place, fill the frame with the sheet, hold steady and try again.',
  'scan.notRecognized': 'This does not look like a Vortigate worksheet. Make sure the four corner squares and the bottom code strip are visible, then try again.',
  'scan.noMarkers': 'We could not find the corner markers. Place the whole sheet inside the frame with good lighting.',
  'scan.wrongSheet': 'The scanned code belongs to a different worksheet.',
  'scan.somePartsUncolored': 'Some parts were not colored yet - they kept their default colors. You can color them and scan again.',
  'scan.successCta': 'View in 3D',
  'scan.previewTitle': 'Detected page',
  'scan.confidence': 'Scan confidence',
  'scan.colorOf': 'Color',
  'scan.needsColor': 'not colored',
  'scan.processLocal': 'Your photo is processed on your device only - nothing is uploaded.',

  'viewer.title': '3D Character',
  'viewer.noColors': 'This character still has its default colors. Scan its worksheet to apply your own colors!',
  'viewer.scanCta': 'Scan the worksheet',
  'viewer.animations': 'Animations',
  'viewer.controlsHint': 'Drag to rotate - pinch or scroll to zoom.',
  'viewer.arUnsupported': 'Augmented Reality is not supported on this device or browser. The 3D viewer works everywhere.',
  'viewer.yourColors': 'Your colors',

  'ar.title': 'Augmented Reality',
  'ar.subtitle': 'Place your character in the real world.',
  'ar.instructions': 'Move your phone slowly to find a surface, then tap to place your character. Use the buttons to rotate and resize it.',
  'ar.start': 'Start AR',
  'ar.stop': 'Exit AR',
  'ar.unsupported': 'AR is not available on this device. Try a recent Android phone with Chrome, or an iPhone with a compatible browser. You can still enjoy the 3D viewer.',
  'ar.openViewer': 'Open the 3D Viewer',
  'ar.rotateLeft': 'Rotate left',
  'ar.rotateRight': 'Rotate right',
  'ar.bigger': 'Bigger',
  'ar.smaller': 'Smaller',

  'games.title': 'Games',
  'games.subtitle': 'Real games that use the exact character you colored.',
  'games.withYourCharacter': 'Plays with your customized character',
  'games.startAdventure': 'Start Adventure',
  'game.hud.stars': 'Stars',
  'game.hud.objective': 'Collect all stars, then reach the portal!',
  'game.hud.checkpoint': 'Checkpoint reached!',
  'game.introTitle': 'My Character Adventure',
  'game.introText': 'Collect every star, pass the checkpoints and reach the glowing portal. Watch out for the rocks!',
  'game.start': 'Start Playing',
  'game.desktopControls': 'Desktop: WASD or arrows to move, Space to jump.',
  'game.mobileControls': 'Use the joystick to move and the jump button to hop.',
  'game.rotateHint': 'Tip: turn your phone sideways for a bigger view.',
  'game.completeTitle': 'Adventure Complete!',
  'game.completeText': 'You collected all the stars and reached the portal. Great job!',
  'game.playAgain': 'Play Again',
  'game.resume': 'Resume',
  'game.paused': 'Paused',
  'game.needColors': 'Your default colors are being used. Scan your worksheet to play with your own colors!',

  'games.colorMatch.title': 'Color Matching',
  'games.colorMatch.text': 'Tap the color that matches the word!',
  'games.colorMatch.score': 'Score',
  'games.colorMatch.time': 'Time',
  'games.colorMatch.over': 'Time is up! Your score:',
  'games.colorMatch.playAgain': 'Play Again',
  'games.memory.title': 'Memory Game',
  'games.memory.text': 'Find all the matching pairs.',
  'games.memory.moves': 'Moves',
  'games.memory.won': 'You found every pair. Wonderful!',

  'books.title': 'Coloring Books',
  'books.subtitle': 'Printed collections for hours of coloring away from screens.',
  'books.preview': 'Preview',
  'books.pagesLabel': 'pages',
  'books.orderNote': 'Orders are confirmed through WhatsApp. Send us the book and quantity and we will reply with delivery details.',

  'services.title': 'Services & Solutions',
  'services.subtitle': 'The public platform is free. These are the paid customization and implementation services Vortigate provides.',
  'services.freeBanner': 'For families and children, everything on this platform is free.',
  'services.paidBanner': 'For schools, museums, and organizations, Vortigate builds tailored interactive experiences.',
  'services.cta': 'Discuss a project on WhatsApp',
  'services.ctaEmail': 'Or email us',

  'about.title': 'About the Platform',
  'about.p1': 'The platform turns coloring into an interactive adventure. Children color printed worksheets, scan them with a phone camera, and their colors flow straight into a 3D character that mirrors every part they colored.',
  'about.p2': 'Everything happens on the device: photos are processed locally, nothing is uploaded to any server, and no accounts are needed. The platform is completely free for families, schools and children everywhere.',
  'about.p3': 'Vortigate designs and builds the platform, the characters, the worksheets, the games and the AR experiences - and partners with schools, museums and organizations to create custom versions of the whole experience.',
  'about.privacyTitle': 'Child-friendly by design',
  'about.privacyText': 'No registration, no personal data collection, no cloud uploads of drawings. Camera photos stay on your phone.',

  'contact.title': 'Contact',
  'contact.subtitle': 'Questions, ideas or a new project? Send us a message.',
  'contact.name': 'Your name',
  'contact.email': 'Your email',
  'contact.message': 'Your message',
  'contact.send': 'Open email draft',
  'contact.sendNote': 'This opens your email app with the message prepared - nothing is sent without you pressing send.',
  'contact.whatsapp': 'Chat on WhatsApp',
  'contact.socials': 'Follow us',

  'pwa.install': 'Install the app',
  'pwa.installText': 'Add the platform to your home screen for a full-screen experience.',
  'pwa.installed': 'App installed!',
  'pwa.updateReady': 'A new version is available.',
  'pwa.reload': 'Refresh',
  'pwa.iosInstall': 'On iPhone: open in Safari, tap Share, then Add to Home Screen.',

  'footer.freeNote': 'The platform is free for everyone. Photos are processed on your device and never uploaded.',
  'footer.rights': 'Vortigate - Interactive experiences for children.',
  'footer.docs': 'Built and maintained by the Vortigate team.',
} as const

export type DictKey = keyof typeof en
export type Dict = Record<DictKey, string>

import { ar } from './ar'

export const dictionaries: Record<Lang, Dict> = { en, ar }

interface I18nContextValue {
  lang: Lang
  dir: 'ltr' | 'rtl'
  t: (key: DictKey) => string
  setLang: (l: Lang) => void
}

const I18nContext = createContext<I18nContextValue | null>(null)

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>('en')

  useEffect(() => {
    const saved = (typeof window !== 'undefined' && window.localStorage.getItem('vortigate:lang')) as Lang | null
    if (saved === 'en' || saved === 'ar') {
      const id = window.setTimeout(() => setLangState(saved), 0)
      return () => window.clearTimeout(id)
    }
  }, [])

  useEffect(() => {
    const dir = lang === 'ar' ? 'rtl' : 'ltr'
    document.documentElement.lang = lang
    document.documentElement.dir = dir
    window.localStorage.setItem('vortigate:lang', lang)
  }, [lang])

  const value = useMemo<I18nContextValue>(() => ({
    lang,
    dir: lang === 'ar' ? 'rtl' : 'ltr',
    t: (key: DictKey) => dictionaries[lang][key] ?? dictionaries.en[key] ?? key,
    setLang: setLangState,
  }), [lang])

  return React.createElement(I18nContext.Provider, { value }, children)
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext)
  if (!ctx) throw new Error('useI18n must be used inside I18nProvider')
  return ctx
}
