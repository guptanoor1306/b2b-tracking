'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { CheckCircle2, ImagePlus, Trash2 } from 'lucide-react'
import {
  uploadAutomatedQcScreenshot,
  removeAutomatedQcScreenshot,
} from '@/lib/actions/automated-qc'
import { AUTOMATED_QC_STAGE, isAutomatedQcComplete } from '@/lib/automated-qc'
import { AUTOMATED_QC_MAX_BYTES } from '@/lib/automated-qc-storage'
import { prepareAutomatedQcUpload } from '@/lib/client/resize-automated-qc-image'
import { cn } from '@/lib/utils'

type Props = {
  projectId: string
  currentStage: string
  screenshotPath: string | null | undefined
  initialPreviewUrl?: string | null
  open: boolean
  onClose: () => void
}

export function AutomatedQcModal({
  projectId,
  currentStage,
  screenshotPath,
  initialPreviewUrl,
  open,
  onClose,
}: Props) {
  const router = useRouter()
  const inputRef = useRef<HTMLInputElement>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(initialPreviewUrl ?? null)
  const [pending, setPending] = useState<'upload' | 'remove' | null>(null)
  const [error, setError] = useState('')
  const complete = isAutomatedQcComplete(screenshotPath)

  useEffect(() => {
    setPreviewUrl(initialPreviewUrl ?? null)
  }, [initialPreviewUrl, screenshotPath])

  const atStage = currentStage === AUTOMATED_QC_STAGE

  const handleFile = async (file: File | null) => {
    if (!file) return
    let uploadFile: File
    try {
      uploadFile = await prepareAutomatedQcUpload(file)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not prepare image.')
      return
    }
    if (uploadFile.size > AUTOMATED_QC_MAX_BYTES) {
      setError(`Image must be under ${Math.round(AUTOMATED_QC_MAX_BYTES / (1024 * 1024))} MB. Large Retina PNGs often fail on production — save as JPEG or resize first.`)
      return
    }
    setPending('upload')
    setError('')
    const formData = new FormData()
    formData.set('screenshot', uploadFile)
    const localPreview = URL.createObjectURL(uploadFile)
    setPreviewUrl(localPreview)
    const result = await uploadAutomatedQcScreenshot(projectId, formData)
    setPending(null)
    if (result.error) {
      setError(result.error)
      setPreviewUrl(initialPreviewUrl ?? null)
      URL.revokeObjectURL(localPreview)
      return
    }
    router.refresh()
  }

  const handleRemove = async () => {
    setPending('remove')
    setError('')
    const result = await removeAutomatedQcScreenshot(projectId)
    setPending(null)
    if (result.error) {
      setError(result.error)
      return
    }
    setPreviewUrl(null)
    router.refresh()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Automated QC"
      size="md"
    >
      <div className="space-y-4">
        <p className="text-sm text-zinc-600">
          Upload a screenshot showing automated QC results. You can move to the next stage only after an image is saved.
          {atStage ? '' : ' Re-open this from the project when the card is at Automated QC.'}
        </p>

        {complete && (
          <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50/80 px-3 py-2 text-sm text-emerald-800">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            Automated QC complete — you may advance the project on the board.
          </div>
        )}

        <div
          className={cn(
            'flex min-h-[180px] flex-col items-center justify-center rounded-xl border border-dashed border-zinc-200 bg-zinc-50/80 p-4',
            previewUrl && 'border-solid bg-white',
          )}
        >
          {previewUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={previewUrl}
              alt="Automated QC screenshot"
              className="max-h-64 w-full rounded-lg object-contain"
            />
          ) : (
            <div className="flex flex-col items-center gap-2 text-zinc-500">
              <ImagePlus className="h-8 w-8" />
              <span className="text-sm">No screenshot yet</span>
            </div>
          )}
        </div>

        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="hidden"
          onChange={e => {
            const file = e.target.files?.[0] ?? null
            e.target.value = ''
            void handleFile(file)
          }}
        />

        {error && <p className="text-sm text-red-600">{error}</p>}

        <div className="flex flex-wrap gap-2 justify-end">
          {previewUrl && (
            <Button
              type="button"
              variant="secondary"
              loading={pending === 'remove'}
              disabled={pending === 'upload'}
              onClick={() => void handleRemove()}
            >
              <Trash2 className="mr-1.5 h-4 w-4" />
              Remove
            </Button>
          )}
          <Button
            type="button"
            variant="secondary"
            onClick={onClose}
          >
            Close
          </Button>
          <Button
            type="button"
            loading={pending === 'upload'}
            disabled={pending === 'remove'}
            onClick={() => inputRef.current?.click()}
          >
            {previewUrl ? 'Replace image' : 'Upload & save'}
          </Button>
        </div>
      </div>
    </Modal>
  )
}

export function AutomatedQcStageGate({
  projectId,
  currentStage,
  screenshotPath,
  initialPreviewUrl,
  internalView,
}: {
  projectId: string
  currentStage: string
  screenshotPath: string | null | undefined
  initialPreviewUrl?: string | null
  internalView: boolean
}) {
  const [open, setOpen] = useState(false)
  const atStage = currentStage === AUTOMATED_QC_STAGE

  useEffect(() => {
    if (internalView && atStage) setOpen(true)
  }, [internalView, atStage, projectId])

  if (!internalView) return null

  return (
    <>
      <div className="rounded-xl border border-violet-200 bg-violet-50/50 px-4 py-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-sm font-semibold text-zinc-900">Automated QC</p>
            <p className="text-xs text-zinc-600">
              {isAutomatedQcComplete(screenshotPath)
                ? 'Screenshot saved. You can move this project forward.'
                : atStage
                  ? 'Upload a screenshot to unlock the next stage.'
                  : 'Required after Animation & VD on this channel.'}
            </p>
          </div>
          <Button type="button" variant="secondary" size="sm" onClick={() => setOpen(true)}>
            {isAutomatedQcComplete(screenshotPath) ? 'View screenshot' : 'Upload screenshot'}
          </Button>
        </div>
      </div>
      <AutomatedQcModal
        projectId={projectId}
        currentStage={currentStage}
        screenshotPath={screenshotPath}
        initialPreviewUrl={initialPreviewUrl}
        open={open}
        onClose={() => setOpen(false)}
      />
    </>
  )
}
