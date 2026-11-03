export const AUTOMATED_QC_BUCKET = 'automated-qc'
export const AUTOMATED_QC_MAX_BYTES = 10 * 1024 * 1024

const ALLOWED = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif'])

export function isAllowedAutomatedQcMime(mime: string): boolean {
  return ALLOWED.has(mime)
}

export function automatedQcStoragePath(projectId: string, ext: string): string {
  return `${projectId}/screenshot.${ext}`
}

export function extForAutomatedQcMime(mime: string): string {
  if (mime === 'image/png') return 'png'
  if (mime === 'image/webp') return 'webp'
  if (mime === 'image/gif') return 'gif'
  return 'jpg'
}
