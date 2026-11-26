'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useI18n } from '@/lib/i18n'
import { worksheets, getWorksheet } from '@/lib/config/worksheets'
import { getCharacter } from '@/lib/config/characters'
import { processScan, type ScanOutput } from '@/lib/scanner/pipeline'
import { openCamera, captureFrame, type CameraHandle } from '@/lib/scanner/camera'
import { store, type ScanResultStored } from '@/lib/storage/store'
import { navigate, assetPath } from '@/lib/router'
import { playSfx } from '@/lib/engines/audio'
import { Spinner } from '@/components/layout/Spinner'

type Stage = 'pick' | 'capture' | 'processing' | 'result'

const PROCESS_STEPS = ['scan.stepDetect', 'scan.stepWarp', 'scan.stepId', 'scan.stepColors'] as const

export default function ScanView({ initialSheet }: { initialSheet?: string | null }) {
  const { t, lang } = useI18n()
  const [stage, setStage] = useState<Stage>(initialSheet ? 'capture' : 'pick')
  const [sheetId, setSheetId] = useState<string | null>(initialSheet ?? null)
  const [stepIndex, setStepIndex] = useState(0)
  const [result, setResult] = useState<ScanOutput | null>(null)
  const [resolvedWorksheet, setResolvedWorksheet] = useState<string | null>(null)
  const [saved, setSaved] = useState<ScanResultStored | null>(null)
  const [cameraError, setCameraError] = useState<null | 'denied' | 'unavailable' | 'https'>(null)
  const [cameraOn, setCameraOn] = useState(false)

  const videoRef = useRef<HTMLVideoElement | null>(null)
  const cameraRef = useRef<CameraHandle | null>(null)
  const fileRef = useRef<HTMLInputElement | null>(null)
  const stepTimer = useRef<ReturnType<typeof setInterval> | null>(null)

  const sheet = sheetId ? getWorksheet(sheetId) : undefined

  useEffect(() => {
    return () => {
      cameraRef.current?.stop()
      if (stepTimer.current) clearInterval(stepTimer.current)
    }
  }, [])

  const runPipeline = useCallback(
    async (
      source: HTMLImageElement | HTMLVideoElement,
      expectedId?: string,
      fromVideo = false
    ) => {
      setStage('processing')
      setStepIndex(0)
      stepTimer.current = setInterval(() => {
        setStepIndex((i) => Math.min(i + 1, PROCESS_STEPS.length - 1))
      }, 450)

      let img: HTMLImageElement | HTMLVideoElement = source
      if (fromVideo) {
        img = await captureFrame(source as HTMLVideoElement)
        cameraRef.current?.stop()
      }

      let output: ScanOutput
      try {
        output = await processScan(img, { expectedWorksheetId: expectedId })
      } finally {
        if (stepTimer.current) clearInterval(stepTimer.current)
      }

      setResult(output)
      const wsId = output.worksheetId ?? expectedId ?? null
      setResolvedWorksheet(wsId)

      if (output.status === 'ok' && wsId) {
        const ws = getWorksheet(wsId)
        const character = ws ? getCharacter(ws.characterId) : undefined
        if (ws && character) {
          const savedResult: ScanResultStored = {
            worksheetId: ws.id,
            characterId: character.id,
            colors: output.colors,
            uncolored: output.uncolored,
            confidence: output.overallConfidence,
            timestamp: Date.now(),
          }
          store.saveScan(savedResult)
          setSaved(savedResult)
          playSfx('win')
        }
      } else {
        playSfx('error')
        setSaved(null)
      }
      setStage('result')
    },
    []
  )

  const startCamera = async () => {
    setCameraError(null)
    const video = videoRef.current
    if (!video) return
    const { handle, error } = await openCamera(video)
    if (error || !handle) {
      setCameraError(error ?? 'unavailable')
      return
    }
    cameraRef.current = handle
    setCameraOn(true)
  }

  const stopCamera = () => {
    cameraRef.current?.stop()
    cameraRef.current = null
    setCameraOn(false)
  }

  const onUpload = (files: FileList | null) => {
    const file = files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const img = new Image()
      img.onload = () => runPipeline(img, sheetId ?? undefined)
      img.src = reader.result as string
    }
    reader.readAsDataURL(file)
  }

  const loadSample = (url: string) => {
    const img = new Image()
    img.onload = () => runPipeline(img, sheetId ?? undefined)
    img.src = assetPath(url)
  }

  // ----------------------------------------------------------- stages
  if (stage === 'pick') {
    return (
      <div className="max-w-5xl mx-auto px-4 py-10 w-full">
        <h1 className="text-3xl font-bold text-neutral-800">{t('scan.title')}</h1>
        <p className="text-neutral-500 mt-2">{t('scan.subtitle')}</p>
        <h2 className="font-semibold text-neutral-700 mt-8 mb-4">{t('scan.pickSheet')}</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {worksheets.map((ws) => (
            <button
              key={ws.id}
              className="brand-surface rounded-3xl overflow-hidden text-left hover:shadow-md transition-shadow"
              onClick={() => {
                setSheetId(ws.id)
                setStage('capture')
              }}
            >
              <img src={assetPath(ws.previewPath)} alt={ws.title[lang]} className="w-full bg-white" loading="lazy" />
              <div className="p-3 text-sm font-medium text-neutral-700">{ws.title[lang]}</div>
            </button>
          ))}
        </div>
        <div className="mt-8">
          <button className="text-sm text-neutral-500 underline underline-offset-4 min-h-9" onClick={() => fileRef.current?.click()}>
            {t('scan.upload')} (auto-detect)
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => onUpload(e.target.files)}
          />
          <p className="text-xs text-neutral-400 mt-2">{t('scan.processLocal')}</p>
        </div>
      </div>
    )
  }

  if (stage === 'processing') {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 w-full">
        <Spinner label={t('scan.processing')} />
        <ol className="mt-8 space-y-3 max-w-sm mx-auto">
          {PROCESS_STEPS.map((s, i) => (
            <li
              key={s}
              className={`flex items-center gap-3 text-sm transition-colors ${
                i < stepIndex
                  ? 'text-[var(--brand-secondary)]'
                  : i === stepIndex
                    ? 'text-neutral-800 font-semibold'
                    : 'text-neutral-300'
              }`}
            >
              <span
                className={`w-6 h-6 rounded-full border-2 flex items-center justify-center text-[10px] ${
                  i <= stepIndex
                    ? 'border-[var(--brand-primary)] text-[var(--brand-primary)]'
                    : 'border-neutral-200 text-neutral-300'
                }`}
              >
                {i < stepIndex ? '✓' : i + 1}
              </span>
              {t(s)}
            </li>
          ))}
        </ol>
      </div>
    )
  }

  if (stage === 'result' && result) {
    const ws = resolvedWorksheet ? getWorksheet(resolvedWorksheet) : undefined
    const character = ws ? getCharacter(ws.characterId) : undefined
    const ok = result.status === 'ok'

    return (
      <div className="max-w-3xl mx-auto px-4 py-10 w-full">
        <h1 className={`text-2xl font-bold ${ok ? 'text-[var(--brand-secondary)]' : 'text-neutral-800'}`}>
          {ok ? t('scan.resultTitle') : t(`scan.${result.message ?? 'notRecognized'}`)}
        </h1>
        {ok ? (
          <p className="text-neutral-500 mt-2">
            {t('scan.resultSub')}
            {result.uncolored.length > 0 && ` ${t('scan.somePartsUncolored')}`}
          </p>
        ) : (
          <p className="text-neutral-500 mt-2">{t('scan.processLocal')}</p>
        )}

        {result.previewDataUrl && (
          <div className="brand-surface rounded-3xl p-4 mt-6">
            <p className="text-xs text-neutral-400 mb-2">{t('scan.previewTitle')}</p>
            <img src={result.previewDataUrl} alt={t('scan.previewTitle')} className="rounded-2xl w-full" />
            <p className="text-xs text-neutral-400 mt-2">
              {t('scan.confidence')}: {Math.round(result.overallConfidence * 100)}%
            </p>
          </div>
        )}

        {ok && character && (
          <div className="brand-surface rounded-3xl p-5 mt-6">
            <h2 className="font-semibold text-neutral-800">{character.name[lang]}</h2>
            <div className="flex flex-wrap gap-3 mt-4">
              {character.colorableParts.map((part) => {
                const detail = result.regionDetails.find((d) => d.regionId === part.region)
                const color = result.colors[part.region]
                return (
                  <div key={part.mesh} className="flex items-center gap-2 text-sm">
                    <span
                      className="w-7 h-7 rounded-full border border-neutral-200 inline-block"
                      style={{ background: color ?? part.defaultColor }}
                      aria-label={part.label[lang]}
                    />
                    <span className="text-neutral-600">{part.label[lang]}</span>
                    {!color && <span className="text-xs text-neutral-400">({t('scan.needsColor')})</span>}
                    {color && detail && (
                      <span className="text-xs text-neutral-300">
                        {Math.round(detail.coloredRatio * 100)}%
                      </span>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-6">
          {ok && character && (
            <>
              <button
                className="btn-brand px-4 py-3 min-h-12"
                onClick={() => navigate(`/character?id=${character.id}`)}
              >
                {t('scan.successCta')}
              </button>
              <button
                className="btn-outline-brand px-4 py-3 min-h-12"
                onClick={() => navigate(`/ar?id=${character.id}`)}
              >
                {t('common.launchAR')}
              </button>
              <button
                className="btn-outline-brand px-4 py-3 min-h-12"
                onClick={() => navigate('/game?id=my-character-adventure')}
              >
                {t('common.playGame')}
              </button>
            </>
          )}
        </div>

        <div className="flex flex-wrap gap-3 mt-6">
          <button
            className="btn-outline-brand px-5 py-2.5 min-h-11 text-sm"
            onClick={() => {
              setResult(null)
              setStage('capture')
            }}
          >
            {t('common.retry')}
          </button>
          <button
            className="text-sm text-neutral-500 underline underline-offset-4 min-h-9 px-3"
            onClick={() => {
              setResult(null)
              setSheetId(null)
              setStage('pick')
            }}
          >
            {t('scan.pickSheet')}
          </button>
        </div>
      </div>
    )
  }

  // ------------------------------------------------ capture stage
  return (
    <div className="max-w-3xl mx-auto px-4 py-10 w-full">
      <div className="flex items-center gap-3">
        <button
          className="w-11 h-11 rounded-full border border-neutral-300 flex items-center justify-center"
          onClick={() => {
            stopCamera()
            setSheetId(null)
            setStage('pick')
          }}
          aria-label={t('common.back')}
        >
          ←
        </button>
        <h1 className="text-2xl font-bold text-neutral-800">
          {sheet ? sheet.title[lang] : t('scan.title')}
        </h1>
      </div>
      <p className="text-neutral-500 mt-3 text-sm">{t('scan.subtitle')}</p>

      <div className="relative rounded-3xl overflow-hidden bg-neutral-900 mt-6 aspect-[3/4] max-w-md mx-auto">
        <video ref={videoRef} className="absolute inset-0 w-full h-full object-cover" playsInline muted />
        {/* framing guide */}
        <div className="absolute inset-6 border-2 border-dashed border-white/60 rounded-2xl pointer-events-none" />
        <div className="absolute inset-x-0 top-4 text-center text-white/80 text-xs pointer-events-none">
          {t('scan.processLocal')}
        </div>
        {cameraError && (
          <div className="absolute inset-0 bg-black/70 flex items-center justify-center p-6 text-center text-white text-sm">
            {t(cameraError === 'denied' ? 'scan.cameraDenied' : 'scan.cameraError')}
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-3 justify-center mt-6">
        <button className="btn-brand px-6 py-3 min-h-12" onClick={startCamera}>
          {t('scan.startCamera')}
        </button>
        <button
          className="btn-brand px-6 py-3 min-h-12"
          disabled={!cameraOn}
          onClick={() => videoRef.current && runPipeline(videoRef.current, sheetId ?? undefined, true)}
          style={{ opacity: cameraOn ? 1 : 0.5 }}
        >
          {t('scan.capture')}
        </button>
        {cameraOn && (
          <button className="btn-outline-brand px-5 py-3 min-h-12" onClick={stopCamera}>
            {t('scan.stopCamera')}
          </button>
        )}
        <button className="btn-outline-brand px-5 py-3 min-h-12" onClick={() => fileRef.current?.click()}>
          {t('scan.upload')}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => onUpload(e.target.files)}
        />
      </div>

      {sheet && (
        <div className="flex flex-wrap gap-2 justify-center mt-5">
          {sheet.samplePhoto && (
            <button className="chip text-sm" onClick={() => loadSample(sheet.samplePhoto!)}>
              {t('common.trySample')}
            </button>
          )}
          {sheet.samplePhotoAlt && (
            <button className="chip text-sm" onClick={() => loadSample(sheet.samplePhotoAlt!)}>
              {t('common.trySample')} 2
            </button>
          )}
        </div>
      )}
    </div>
  )
}
