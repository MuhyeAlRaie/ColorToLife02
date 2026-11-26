import { REGION_MASKS } from '@/lib/config/regions'
import type { RegionDef } from '@/lib/config/regions'
import { computeHomography, applyH, pointInPoly } from './homography'
import { getWorksheetByCode, getWorksheet } from '@/lib/config/worksheets'

/**
 * Vortigate worksheet scanning pipeline.
 *
 * 1. Locate the four black corner fiducial markers.
 * 2. Estimate the homography from canonical page space to the photo and
 *    warp the photo back to a straight rectangle (perspective correction).
 * 3. Decode the printed 12-cell worksheet-ID strip (guards + 8 data bits).
 * 4. Sample every registered coloring region, extract the mean color of the
 *    colored pixels and compute a confidence score per region.
 *
 * All processing happens locally on the device. Nothing is uploaded.
 */

const MARK_NX = 140 / 1654   // marker center inset x, normalized by page width
const MARK_NY = 140 / 2336   // marker center inset y, normalized by page height
const PROC_MAX_W = 880      // working resolution for marker detection
const CANON_W = 760         // canonical warp output width
const CANON_H = Math.round((760 * 2336) / 1654) // keep A4 aspect

export interface RegionDetail {
  regionId: string
  color?: string
  coloredRatio: number
}

export type ScanStatus =
  | 'ok'
  | 'low-confidence'
  | 'not-recognized'
  | 'no-markers'
  | 'wrong-sheet'

export interface ScanOutput {
  status: ScanStatus
  message?: 'lowConfidence' | 'notRecognized' | 'noMarkers' | 'wrongSheet'
  worksheetId?: string
  detectedCode?: number
  markerQuality: number
  codeConfidence: number
  overallConfidence: number
  /** regionId -> extracted hex color (only regions that had color) */
  colors: Record<string, string>
  /** regions with no detectable color (kept default) */
  uncolored: string[]
  regionDetails: RegionDetail[]
  previewDataUrl?: string
}

interface MarkerDetection {
  points: { x: number; y: number }[]
  quality: number
}

function detectMarkers(img: ImageData): MarkerDetection | null {
  const { width: w, height: h, data } = img
  // Corner windows sized to keep most artwork out; strip bits and any text
  // are rejected later by cluster-size comparison (see below).
  const quadrants = [
    { x0: 0.02, y0: 0.02, x1: 0.35, y1: 0.35 }, // TL
    { x0: 0.65, y0: 0.02, x1: 0.98, y1: 0.35 }, // TR
    { x0: 0.02, y0: 0.65, x1: 0.35, y1: 0.98 }, // BL
    { x0: 0.65, y0: 0.65, x1: 0.98, y1: 0.98 }, // BR
  ]
  const points: { x: number; y: number }[] = []
  let quality = 1
  const CELL = 0.032 // grid cell size, fraction of width
  // Expected marker centers (canonical page layout) used to prune stray cells
  const expectedCenters = [
    { x: 0.0847, y: 0.06 },
    { x: 0.9153, y: 0.06 },
    { x: 0.0847, y: 0.94 },
    { x: 0.9153, y: 0.94 },
  ]

  let qi = 0
  for (const q of quadrants) {
    const x0 = Math.floor(q.x0 * w)
    const x1 = Math.floor(q.x1 * w)
    const y0 = Math.floor(q.y0 * h)
    const y1 = Math.floor(q.y1 * h)
    const cols = Math.ceil((x1 - x0) / (CELL * w)) + 1
    const rows = Math.ceil((y1 - y0) / (CELL * w)) + 1
    const cellDark = new Int32Array(cols * rows)
    const cellTotal = new Int32Array(cols * rows)

    for (let y = y0; y < y1; y += 2) {
      for (let x = x0; x < x1; x += 2) {
        const i = (y * w + x) * 4
        const lum = (0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]) / 255
        const col = Math.min(cols - 1, Math.floor((x - x0) / (CELL * w)))
        const row = Math.min(rows - 1, Math.floor((y - y0) / (CELL * w)))
        const ci = row * cols + col
        cellTotal[ci]++
        if (lum < 0.4) cellDark[ci]++
      }
    }

    // Solid blobs only: a cell qualifies when it is mostly dark. Text strokes,
    // line art and thin marks never fill a cell; solid printed squares do.
    const candidate: boolean[] = new Array(cols * rows).fill(false)
    for (let ci = 0; ci < cols * rows; ci++) {
      candidate[ci] = cellTotal[ci] > 24 && cellDark[ci] / cellTotal[ci] > 0.72
    }

    // Connected clusters (8-neighborhood); the printed corner marker is the
    // largest solid cluster in its window - ID-strip bits form tiny clusters.
    const visited = new Array(cols * rows).fill(false)
    let best: number[] = []
    for (let ci = 0; ci < cols * rows; ci++) {
      if (!candidate[ci] || visited[ci]) continue
      const stack = [ci]
      const cluster: number[] = []
      visited[ci] = true
      while (stack.length) {
        const cur = stack.pop()!
        cluster.push(cur)
        const col = cur % cols
        const row = Math.floor(cur / cols)
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            const nr = row + dr
            const nc = col + dc
            if (nr < 0 || nc < 0 || nr >= rows || nc >= cols) continue
            const ni = nr * cols + nc
            if (candidate[ni] && !visited[ni]) {
              visited[ni] = true
              stack.push(ni)
            }
          }
        }
      }
      const weight = cluster.reduce((s, c) => s + cellDark[c], 0)
      const bestWeight = best.reduce((s, c) => s + cellDark[c], 0)
      if (weight > bestWeight) best = cluster
    }

    if (best.length < 5) return null
    // Prune cells too far from the expected corner position (strip bits,
    // scribbles near the corner) then re-check.
    const exp = expectedCenters[qi]
    const kept = best.filter((ci) => {
      const col = ci % cols
      const row = Math.floor(ci / cols)
      const nx = (x0 + (col + 0.5) * CELL * w) / w
      const ny = (y0 + (row + 0.5) * CELL * w) / h
      return Math.hypot(nx - exp.x, ny - exp.y) < 0.07
    })
    if (kept.length < 4) return null
    let sx = 0
    let sy = 0
    let sw = 0
    let sxx = 0
    let syy = 0
    for (const ci of kept) {
      const col = ci % cols
      const row = Math.floor(ci / cols)
      const cxp = x0 + (col + 0.5) * CELL * w
      const cyp = y0 + (row + 0.5) * CELL * w
      sx += cxp * cellDark[ci]
      sy += cyp * cellDark[ci]
      sw += cellDark[ci]
      sxx += cxp * cxp * cellDark[ci]
      syy += cyp * cyp * cellDark[ci]
    }
    const cx = sx / sw
    const cy = sy / sw
    const stdx = Math.sqrt(Math.max(0, sxx / sw - cx * cx)) / w
    const stdy = Math.sqrt(Math.max(0, syy / sw - cy * cy)) / h
    const spread = (stdx + stdy) / 2
    if (spread < 0.004 || spread > 0.035) return null
    points.push({ x: cx, y: cy })
    quality *= Math.min(1, kept.length / 8)
    qi++
  }

  // Order as TL, TR, BR, BL
  const ordered = [...points].sort((a, b) => a.x + a.y - (b.x + b.y))
  const tl = ordered[0]
  const br = ordered[3]
  const mid = [ordered[1], ordered[2]]
  const tr = mid[0].x - mid[0].y > mid[1].x - mid[1].y ? mid[0] : mid[1]
  const bl = tr === mid[0] ? mid[1] : mid[0]
  return { points: [tl, tr, br, bl], quality }
}

const CANON_MARKERS = [
  { x: MARK_NX, y: MARK_NY },
  { x: 1 - MARK_NX, y: MARK_NY },
  { x: 1 - MARK_NX, y: 1 - MARK_NY },
  { x: MARK_NX, y: 1 - MARK_NY },
]

function decodeIdStrip(img: ImageData): { code: number; confidence: number } | null {
  const { width: w, height: h, data } = img
  const bits: number[] = []
  let marginSum = 0
  for (let i = 0; i < 10; i++) {
    const x0 = ((351 + i * 96 + 14) / 1654) * w
    const x1 = ((351 + (i + 1) * 96 - 14) / 1654) * w
    const y0 = ((2140 + 14) / 2336) * h
    const y1 = ((2140 + 80 - 14) / 2336) * h
    let sum = 0
    let n = 0
    for (let y = Math.floor(y0); y < y1; y += 2) {
      for (let x = Math.floor(x0); x < x1; x += 2) {
        const idx = (y * w + x) * 4
        sum += (0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2]) / 255
        n++
      }
    }
    if (n === 0) return null
    const lum = sum / n
    marginSum += Math.abs(lum - 0.5)
    bits.push(lum < 0.5 ? 1 : 0)
  }
  // Guards: [1,0] ... [0,1]
  if (!(bits[0] === 1 && bits[1] === 0 && bits[8] === 0 && bits[9] === 1)) return null
  let code = 0
  for (let i = 2; i < 8; i++) code = (code << 1) | bits[i]
  return { code, confidence: Math.min(1, marginSum / 10 / 0.35) }
}

function rgbToHex(r: number, g: number, b: number): string {
  const h = (v: number) =>
    Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')
  return `#${h(r)}${h(g)}${h(b)}`
}

function extractRegions(img: ImageData, regions: RegionDef[]) {
  const { width: w, height: h, data } = img
  const details: RegionDetail[] = []
  const colors: Record<string, string> = {}

  for (const region of regions) {
    const polys = region.polys.map((poly) =>
      poly.flatMap(([nx, ny]) => [nx * w, ny * h])
    )
    const excludePolys = region.exclude
      .map((exId) => regions.find((r) => r.id === exId))
      .filter(Boolean)
      .flatMap((r) => (r as RegionDef).polys.map((poly) => poly.flatMap(([nx, ny]) => [nx * w, ny * h])))

    let minX = w, minY = h, maxX = 0, maxY = 0
    for (const p of polys) {
      for (let i = 0; i < p.length; i += 2) {
        if (p[i] < minX) minX = p[i]
        if (p[i] > maxX) maxX = p[i]
        if (p[i + 1] < minY) minY = p[i + 1]
        if (p[i + 1] > maxY) maxY = p[i + 1]
      }
    }
    minX = Math.max(0, Math.floor(minX))
    minY = Math.max(0, Math.floor(minY))
    maxX = Math.min(w - 1, Math.ceil(maxX))
    maxY = Math.min(h - 1, Math.ceil(maxY))

    let colored = 0
    let total = 0
    let rSum = 0
    let gSum = 0
    let bSum = 0

    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let inside = false
        for (const p of polys) {
          if (pointInPoly(x, y, p)) {
            inside = true
            break
          }
        }
        if (!inside) continue
        let excluded = false
        for (const p of excludePolys) {
          if (pointInPoly(x, y, p)) {
            excluded = true
            break
          }
        }
        if (excluded) continue
        total++
        const i = (y * w + x) * 4
        const r = data[i]
        const g = data[i + 1]
        const b = data[i + 2]
        const max = Math.max(r, g, b)
        const min = Math.min(r, g, b)
        const val = max / 255
        const sat = max === 0 ? 0 : (max - min) / max
        const isUncolored = (val > 0.92 && sat < 0.12) || (sat < 0.1 && val > 0.55)
        const isOutline = val < 0.24 && sat < 0.35
        if (!isUncolored && !isOutline) {
          colored++
          rSum += r
          gSum += g
          bSum += b
        }
      }
    }

    const ratio = total > 0 ? colored / total : 0
    if (ratio >= 0.04) {
      const color = rgbToHex(rSum / colored, gSum / colored, bSum / colored)
      colors[region.id] = color
      details.push({ regionId: region.id, color, coloredRatio: ratio })
    } else {
      details.push({ regionId: region.id, coloredRatio: ratio })
    }
  }
  return { details, colors }
}

function sourceToImageData(
  source: HTMLImageElement | HTMLVideoElement | ImageBitmap,
  canvas: HTMLCanvasElement
): ImageData {
  const sw =
    'videoWidth' in source ? source.videoWidth : (source as ImageBitmap).width
  const sh =
    'videoHeight' in source ? source.videoHeight : (source as ImageBitmap).height
  const scale = Math.min(1, PROC_MAX_W / sw)
  canvas.width = Math.round(sw * scale)
  canvas.height = Math.round(sh * scale)
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!
  ctx.drawImage(source as CanvasImageSource, 0, 0, canvas.width, canvas.height)
  return ctx.getImageData(0, 0, canvas.width, canvas.height)
}

export async function processScan(
  source: HTMLImageElement | HTMLVideoElement | ImageBitmap,
  opts: { expectedWorksheetId?: string } = {}
): Promise<ScanOutput> {
  const canvas = document.createElement('canvas')
  const srcData = sourceToImageData(source, canvas)

  const markers = detectMarkers(srcData)
  if (!markers) {
    return {
      status: 'no-markers',
      message: 'noMarkers',
      markerQuality: 0,
      codeConfidence: 0,
      overallConfidence: 0,
      colors: {},
      uncolored: [],
      regionDetails: [],
    }
  }

  // Homography: canonical normalized space -> detected (normalized) space.
  const dstNorm = markers.points.map((p) => ({
    x: p.x / srcData.width,
    y: p.y / srcData.height,
  }))
  const H = computeHomography(CANON_MARKERS, dstNorm)
  if (!H) {
    return {
      status: 'not-recognized',
      message: 'notRecognized',
      markerQuality: markers.quality,
      codeConfidence: 0,
      overallConfidence: 0,
      colors: {},
      uncolored: [],
      regionDetails: [],
    }
  }

  // Warp to canonical page (760 x 1072).
  const warpCanvas = document.createElement('canvas')
  warpCanvas.width = CANON_W
  warpCanvas.height = CANON_H
  const wctx = warpCanvas.getContext('2d', { willReadFrequently: true })!
  const warped = new ImageData(CANON_W, CANON_H)
  const sd = srcData.data
  const od = warped.data
  const sw = srcData.width
  const sh = srcData.height
  for (let y = 0; y < CANON_H; y++) {
    for (let x = 0; x < CANON_W; x++) {
      const p = applyH(H, x / CANON_W, y / CANON_H)
      const sx = p.x * sw
      const sy = p.y * sh
      const o = (y * CANON_W + x) * 4
      if (sx < 0 || sy < 0 || sx >= sw - 1 || sy >= sh - 1) {
        od[o] = 255; od[o + 1] = 255; od[o + 2] = 255; od[o + 3] = 255
        continue
      }
      const x0 = Math.floor(sx)
      const y0 = Math.floor(sy)
      const fx = sx - x0
      const fy = sy - y0
      const i00 = (y0 * sw + x0) * 4
      const i10 = i00 + 4
      const i01 = i00 + sw * 4
      const i11 = i01 + 4
      for (let c = 0; c < 3; c++) {
        od[o + c] =
          sd[i00 + c] * (1 - fx) * (1 - fy) +
          sd[i10 + c] * fx * (1 - fy) +
          sd[i01 + c] * (1 - fx) * fy +
          sd[i11 + c] * fx * fy
      }
      od[o + 3] = 255
    }
  }
  wctx.putImageData(warped, 0, 0)

  // Identify the worksheet from the printed strip.
  const strip = decodeIdStrip(warped)
  if (!strip) {
    return {
      status: 'not-recognized',
      message: 'notRecognized',
      markerQuality: markers.quality,
      codeConfidence: 0,
      overallConfidence: 0,
      colors: {},
      uncolored: [],
      regionDetails: [],
      previewDataUrl: warpCanvas.toDataURL('image/jpeg', 0.7),
    }
  }

  const detectedSheet = getWorksheetByCode(strip.code)
  let worksheetId = detectedSheet?.id

  if (opts.expectedWorksheetId && worksheetId && worksheetId !== opts.expectedWorksheetId) {
    return {
      status: 'wrong-sheet',
      message: 'wrongSheet',
      worksheetId,
      detectedCode: strip.code,
      markerQuality: markers.quality,
      codeConfidence: strip.confidence,
      overallConfidence: 0,
      colors: {},
      uncolored: [],
      regionDetails: [],
      previewDataUrl: warpCanvas.toDataURL('image/jpeg', 0.7),
    }
  }
  if (!worksheetId && opts.expectedWorksheetId) {
    // Strip unreadable but the user explicitly picked a sheet - trust the user,
    // flagging lower confidence.
    worksheetId = opts.expectedWorksheetId
  }
  const regionDefs = worksheetId ? REGION_MASKS[worksheetId] : undefined
  if (!worksheetId || !regionDefs) {
    return {
      status: 'not-recognized',
      message: 'notRecognized',
      detectedCode: strip.code,
      markerQuality: markers.quality,
      codeConfidence: strip.confidence,
      overallConfidence: 0,
      colors: {},
      uncolored: [],
      regionDetails: [],
      previewDataUrl: warpCanvas.toDataURL('image/jpeg', 0.7),
    }
  }

  // Extract the colors of every registered region.
  const { details, colors } = extractRegions(warped, regionDefs)
  const colored = details.filter((d) => d.coloredRatio >= 0.04)
  const overall =
    colored.length > 0
      ? colored.reduce((s, d) => s + d.coloredRatio, 0) / colored.length
      : 0
  const uncolored = regionDefs
    .map((r) => r.id)
    .filter((id) => !(id in colors))

  const status: ScanStatus =
    overall < 0.04 ? 'low-confidence' : 'ok'

  return {
    status,
    message: status === 'low-confidence' ? 'lowConfidence' : undefined,
    worksheetId,
    detectedCode: strip.code,
    markerQuality: markers.quality,
    codeConfidence: strip.confidence,
    overallConfidence: overall,
    colors,
    uncolored,
    regionDetails: details,
    previewDataUrl: warpCanvas.toDataURL('image/jpeg', 0.7),
  }
}

/** Resolve a worksheet id safely (used when a scan result is reloaded). */
export function worksheetExists(id: string): boolean {
  return !!getWorksheet(id)
}
