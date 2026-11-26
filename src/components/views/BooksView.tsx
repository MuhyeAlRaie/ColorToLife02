'use client'

import { useState } from 'react'
import { useI18n } from '@/lib/i18n'
import { books } from '@/lib/config/books'
import { platform } from '@/lib/config/platform'
import { assetPath } from '@/lib/router'

function BookCard({ bookId }: { bookId: string }) {
  const { t, lang } = useI18n()
  const book = books.find((b) => b.id === bookId)!
  const [qty, setQty] = useState(1)
  const [previewOpen, setPreviewOpen] = useState(false)

  const waText = encodeURIComponent(
    `${lang === 'ar' ? 'مرحباً، أود طلب' : 'Hello, I would like to order'} "${book.title.en}" x${qty}`
  )

  return (
    <div className="brand-surface rounded-3xl overflow-hidden shadow-sm flex flex-col">
      <img src={assetPath(book.cover)} alt={book.title[lang]} className="w-full object-contain bg-white" loading="lazy" />
      <div className="p-5 flex flex-col gap-3 flex-1">
        <h2 className="font-bold text-xl text-neutral-800">{book.title[lang]}</h2>
        <p className="text-sm text-neutral-500 flex-1">{book.description[lang]}</p>
        <div className="flex items-center gap-3 text-sm text-neutral-500">
          <span>{book.pages} {t('books.pagesLabel')}</span>
          <span aria-hidden>•</span>
          <span>{t('common.ageGroup')} {book.ageGroup}</span>
        </div>
        {book.price && <p className="font-bold text-[var(--brand-primary)]">{book.price}</p>}

        {previewOpen && (
          <div className="flex gap-2 flex-wrap">
            {book.previews.map((p) => (
              <img key={p} src={assetPath(p)} alt="" className="w-20 h-20 rounded-xl object-cover" loading="lazy" />
            ))}
          </div>
        )}
        <button
          className="text-sm text-[var(--brand-secondary)] underline underline-offset-4 text-left min-h-9"
          onClick={() => setPreviewOpen((o) => !o)}
        >
          {t('books.preview')}
        </button>

        <div className="flex items-center gap-3">
          <span className="text-sm text-neutral-600">{t('common.quantity')}</span>
          <div className="flex items-center gap-2">
            <button
              className="w-11 h-11 rounded-full border border-neutral-300 text-lg font-bold"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              aria-label="-"
            >
              −
            </button>
            <span className="w-8 text-center font-semibold">{qty}</span>
            <button
              className="w-11 h-11 rounded-full border border-neutral-300 text-lg font-bold"
              onClick={() => setQty((q) => Math.min(99, q + 1))}
              aria-label="+"
            >
              +
            </button>
          </div>
        </div>

        <a
          className="btn-brand px-4 py-3 min-h-12 inline-flex items-center justify-center text-center"
          href={`https://wa.me/${platform.contact.whatsappNumber}?text=${waText}`}
          target="_blank"
          rel="noreferrer"
        >
          {t('common.orderWhatsapp')}
        </a>
        {!book.price && (
          <button
            className="text-sm text-neutral-500 underline underline-offset-4 min-h-9"
            onClick={() =>
              window.open(`https://wa.me/${platform.contact.whatsappNumber}?text=${waText}`, '_blank')
            }
          >
            {t('common.askPrice')}
          </button>
        )}
      </div>
    </div>
  )
}

export default function BooksView() {
  const { t } = useI18n()
  return (
    <div className="max-w-6xl mx-auto px-4 py-10 w-full">
      <h1 className="text-3xl font-bold text-neutral-800">{t('books.title')}</h1>
      <p className="text-neutral-500 mt-2">{t('books.subtitle')}</p>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-8">
        {books.filter((b) => b.published).map((b) => (
          <BookCard key={b.id} bookId={b.id} />
        ))}
      </div>
      <p className="text-sm text-neutral-500 mt-8 brand-surface rounded-2xl p-4">
        {t('books.orderNote')}
      </p>
    </div>
  )
}
