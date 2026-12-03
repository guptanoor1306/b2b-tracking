import { AUTOMATED_QC_MAX_BYTES, resolveAutomatedQcMime } from '@/lib/automated-qc-storage'

const MAX_DIMENSION_PX = 1920
const TARGET_MIME = 'image/jpeg'

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(url)
      resolve(img)
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('Could not read image.'))
    }
    img.src = url
  })
}

function canvasToBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      b => (b ? resolve(b) : reject(new Error('Could not compress image.'))),
      TARGET_MIME,
      quality,
    )
  })
}

/** Resize screenshots before upload so server actions stay under body limits. GIFs pass through unchanged. */
export async function prepareAutomatedQcUpload(file: File): Promise<File> {
  const mime = resolveAutomatedQcMime(file)
  if (!mime) {
    throw new Error('Use a JPEG, PNG, WebP, or GIF image.')
  }
  if (mime === 'image/gif') {
    if (file.size > AUTOMATED_QC_MAX_BYTES) {
      throw new Error(`GIF must be under ${Math.round(AUTOMATED_QC_MAX_BYTES / (1024 * 1024))} MB.`)
    }
    return file
  }

  const img = await loadImage(file)
  const scale = Math.min(1, MAX_DIMENSION_PX / Math.max(img.width, img.height, 1))
  const w = Math.max(1, Math.round(img.width * scale))
  const h = Math.max(1, Math.round(img.height * scale))

  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Could not process image.')
  ctx.drawImage(img, 0, 0, w, h)

  let quality = 0.88
  let blob = await canvasToBlob(canvas, quality)
  while (blob.size > AUTOMATED_QC_MAX_BYTES && quality > 0.45) {
    quality -= 0.08
    blob = await canvasToBlob(canvas, quality)
  }
  if (blob.size > AUTOMATED_QC_MAX_BYTES) {
    throw new Error('Image is still too large after compression. Try a smaller screenshot.')
  }

  const base = file.name.replace(/\.[^.]+$/, '') || 'screenshot'
  return new File([blob], `${base}.jpg`, { type: TARGET_MIME, lastModified: Date.now() })
}