export const AUTOMATED_QC_BUCKET = 'automated-qc'
export const AUTOMATED_QC_MAX_BYTES = 10 * 1024 * 1024

const ALLOWED = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'])

export function isAllowedAutomatedQcMime(mime: string): boolean {
  if (!mime) return false
  return ALLOWED.has(mime.toLowerCase())
}

export function automatedQcStoragePath(projectId: string, ext: string): string {
  return `${projectId}/screenshot.${ext}`
}

export function extForAutomatedQcMime(mime: string, fileName?: string): string {
  const m = mime.toLowerCase()
  if (m === 'image/png') return 'png'
  if (m === 'image/webp') return 'webp'
  if (m === 'image/gif') return 'gif'
  if (m === 'image/jpeg' || m === 'image/jpg') return 'jpg'
  const fromName = fileName?.match(/\.(png|jpe?g|webp|gif)$/i)?.[1]?.toLowerCase()
  if (fromName === 'jpeg') return 'jpg'
  if (fromName) return fromName === 'jpg' ? 'jpg' : fromName
  return 'jpg'
}

/** macOS / Chrome often send empty or generic type for screenshots — infer from filename when safe. */
export function resolveAutomatedQcMime(file: File): string | null {
  const type = file.type?.toLowerCase() ?? ''
  if (isAllowedAutomatedQcMime(type)) return type === 'image/jpg' ? 'image/jpeg' : type
  if (type === '' || type === 'application/octet-stream') {
    const name = file.name.toLowerCase()
    if (name.endsWith('.png')) return 'image/png'
    if (name.endsWith('.webp')) return 'image/webp'
    if (name.endsWith('.gif')) return 'image/gif'
    if (/\.(jpe?g)$/.test(name)) return 'image/jpeg'
  }
  return null
}
