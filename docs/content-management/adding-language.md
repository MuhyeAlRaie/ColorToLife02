# Adding a New Language

The interface is bilingual English/Arabic out of the box, with automatic
RTL. Adding a third language (e.g. French) takes four steps.

## 1. Create the dictionary

Copy `src/lib/i18n/en.ts` to `src/lib/i18n/fr.ts` and translate every value.
Keys must mirror `en.ts` exactly — TypeScript enforces this (`Dict` is
`Record<DictKey, string>`), so a missing or extra key fails the build.

```ts
import type { Dict } from './index'

export const fr: Dict = {
  'nav.home': 'Accueil',
  'nav.explore': 'Explorer les activités',
  // ...every key from en.ts
}
```

## 2. Register the language

`src/lib/i18n/index.tsx`:

```ts
export type Lang = 'en' | 'ar' | 'fr'

import { fr } from './fr'

export const dictionaries: Record<Lang, Dict> = { en, ar, fr }
```

## 3. Direction (RTL/LTR)

`I18nProvider` sets `document.documentElement.dir` to `'rtl'` for Arabic and
`'ltr'` otherwise. Add the new language to the direction map:

```ts
const dir = lang === 'ar' ? 'rtl' : 'ltr'
```

Add a language map for any future RTL language (e.g. Hebrew) the same way.

## 4. Translate activity/content data

Every config with a `LocalizedText` field needs the new key:

```ts
// src/lib/config/types.ts
export interface LocalizedText { en: string; ar: string; fr: string }
```

Then update all `title`/`description`/`label` values in: categories,
characters, worksheets, activities, games, books, services and client
configs. TypeScript will point at every missing one.

## 5. Language switcher

The header button currently toggles EN↔AR. Convert it to a dropdown when
more than two languages exist — keep the 44px minimum touch target, store
the choice in LocalStorage (`vortigate:lang`).

## 6. Test language switching

1. Switch EN → new language → AR: navigation, home, scan flow, viewer, game
   HUD, books and contact all localize.
2. RTL: Arabic still flips layout; the new LTR language must NOT flip it.
3. Check text overflow: German/Russian-style long labels can overflow
   buttons — shorten the translation rather than shrinking the button.
4. Restart the browser and confirm the choice persists (LocalStorage).
5. Validation checklist, publish.

## Known layout considerations

- Arabic text renders with the platform's system font stack; no font files
  are bundled. If a language needs special glyphs, add a self-hosted font
  under `public/assets/branding/fonts/` and register it in `globals.css`.
- Numbers and the star icons are locale-neutral.
- The hero headline comes from the client config (`brand.headline`) — add
  the language there too for white-label clients.
