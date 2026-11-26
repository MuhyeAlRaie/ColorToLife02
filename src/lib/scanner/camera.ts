'use client'

/**
 * Camera access helper. Prefers the rear camera on smartphones and provides
 * clear permission error reporting. Stops all tracks on cleanup.
 */

export interface CameraHandle {
  stream: MediaStream
  stop: () => void
}

export type CameraError = 'denied' | 'unavailable' | 'https'

export async function openCamera(
  video: HTMLVideoElement
): Promise<{ handle: CameraHandle; error?: CameraError }> {
  if (!navigator.mediaDevices?.getUserMedia) {
    return { handle: null as unknown as CameraHandle, error: 'https' }
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: { ideal: 'environment' },
        width: { ideal: 1920 },
        height: { ideal: 1440 },
      },
      audio: false,
    })
    video.srcObject = stream
    video.playsInline = true
    video.muted = true
    await video.play().catch(() => undefined)
    return {
      handle: {
        stream,
        stop: () => stream.getTracks().forEach((t) => t.stop()),
      },
    }
  } catch (err) {
    const e = err as DOMException
    if (e?.name === 'NotAllowedError' || e?.name === 'SecurityError') {
      return { handle: null as unknown as CameraHandle, error: 'denied' }
    }
    return { handle: null as unknown as CameraHandle, error: 'unavailable' }
  }
}

/** Grab the current video frame as an HTMLImageElement (data URL). */
export function captureFrame(video: HTMLVideoElement): Promise<HTMLImageElement> {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas')
    canvas.width = video.videoWidth || 1280
    canvas.height = video.videoHeight || 960
    canvas
      .getContext('2d')!
      .drawImage(video, 0, 0, canvas.width, canvas.height)
    const img = new Image()
    img.onload = () => resolve(img)
    img.src = canvas.toDataURL('image/jpeg', 0.92)
  })
}
